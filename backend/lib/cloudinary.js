const crypto = require('crypto');
const { v2: cloudinary } = require('cloudinary');
require('dotenv').config();

const FOLDER = 'rentspark/properties';
const RESOURCE_TYPE = 'image';
const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp', 'avif'];

// property_images.public_id is varchar(100). "rentspark/properties/" is 21
// characters, leaving 79 for the token.
const PUBLIC_ID_PREFIX = `${FOLDER}/`;
const PUBLIC_ID_TOKEN_LENGTH = 24; // 24 hex chars = 96 bits of entropy
const MAX_PUBLIC_ID_LENGTH = 100;

const PUBLIC_ID_PATTERN = new RegExp(
  `^${PUBLIC_ID_PREFIX.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[a-f0-9]{${PUBLIC_ID_TOKEN_LENGTH}}$`
);

// Delivery transforms. image_url is the gallery hero (PropertyGallery.jsx) and
// is the only one persisted. thumbnail_url is the rail/grid preview and is not
// stored: it is rebuilt from public_id on every read, via buildThumbnailUrl.
// c_limit only downscales and never crops, so it has no crop region for
// auto gravity to pick: combining the two is rejected by Cloudinary with
// "Auto gravity can only be used with crop, fill, thumb, lfill, fill_pad,
// auto, auto_pad", which 400s every hero request.
const IMAGE_TRANSFORM = { width: 1600, crop: 'limit', quality: 'auto', fetch_format: 'auto' };
const THUMBNAIL_TRANSFORM = { width: 600, height: 450, crop: 'fill', gravity: 'auto', quality: 'auto', fetch_format: 'auto' };

// How long a minted public_id stays eligible for rollback deletion. Must be
// long enough to cover a slow upload plus the property POST that follows it.
const REGISTRY_TTL_MS = Number(process.env.CLOUDINARY_REGISTRY_TTL_MS) || 6 * 60 * 60 * 1000; // 6h

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;
const isConfigured = Boolean(cloudName && apiKey && apiSecret);

if (isConfigured) {
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
} else {
  console.warn(
    '[cloudinary] CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET are not all set. ' +
      'POST /api/uploads/signature will return 503 until they are.'
  );
}

/**
 * Registry of public_ids this server minted via /api/uploads/signature.
 *
 * Rollback deletion is only ever allowed for ids in this map. Without it, the
 * destroy(public_id) path would be an unauthenticated arbitrary-asset-delete
 * primitive: a caller could ask for a signature on someone else's public_id and
 * then submit a doomed request to trigger the cleanup.
 *
 * This is an in-process Map and therefore only correct for a single Node
 * instance. Before running more than one instance behind a load balancer, move
 * this to a shared store such as Redis (SET with EX, checked with EXISTS).
 */
const issuedPublicIds = new Map();

function pruneIssuedPublicIds(now = Date.now()) {
  for (const [publicId, expiresAt] of issuedPublicIds) {
    if (expiresAt <= now) {
      issuedPublicIds.delete(publicId);
    }
  }
}

function recordIssuedPublicId(publicId, ttlMs = REGISTRY_TTL_MS) {
  const now = Date.now();
  pruneIssuedPublicIds(now);
  issuedPublicIds.set(publicId, now + ttlMs);
  return publicId;
}

function isIssuedPublicId(publicId) {
  pruneIssuedPublicIds();
  return issuedPublicIds.has(publicId);
}

/** Drops registry entries that survived the TTL, so tests can observe expiry. */
function forgetExpiredPublicIds(now = Date.now()) {
  const before = issuedPublicIds.size;
  pruneIssuedPublicIds(now);
  return before - issuedPublicIds.size;
}

function mintPublicId() {
  const token = crypto.randomBytes(PUBLIC_ID_TOKEN_LENGTH / 2).toString('hex');
  const publicId = `${PUBLIC_ID_PREFIX}${token}`;

  if (publicId.length > MAX_PUBLIC_ID_LENGTH) {
    throw new Error(`Minted public_id exceeds ${MAX_PUBLIC_ID_LENGTH} characters.`);
  }

  recordIssuedPublicId(publicId);
  return publicId;
}

/**
 * Every key in the returned params object is covered by the signature, so the
 * client must echo them back verbatim on the upload request. `api_key`,
 * `resource_type` and `signature` are not part of the signed payload.
 *
 * `folder` is deliberately NOT signed and must never be sent alongside
 * `public_id`. Cloudinary treats `folder` as a path prefix and concatenates it
 * onto `public_id`, so sending both stores the asset as
 * "rentspark/properties/rentspark/properties/<token>". The minted public_id
 * already carries the folder, and that fully-qualified id is what the issued-id
 * registry, PUBLIC_ID_PATTERN, the delivery URLs and the destroy path all
 * expect, so it is the single source of truth for the asset's location.
 */
function buildSignatureParams() {
  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = mintPublicId();

  const toSign = {
    timestamp,
    public_id: publicId,
    allowed_formats: ALLOWED_FORMATS.join(',')
  };

  return {
    signature: cloudinary.utils.api_sign_request(toSign, apiSecret),
    ...toSign
  };
}

// f_auto is part of both transforms, so the delivered URL intentionally carries
// no file extension: the browser is served whichever format it prefers.
function buildImageUrl(publicId) {
  return cloudinary.url(publicId, {
    resource_type: RESOURCE_TYPE,
    secure: true,
    transformation: [IMAGE_TRANSFORM]
  });
}

function buildThumbnailUrl(publicId) {
  return cloudinary.url(publicId, {
    resource_type: RESOURCE_TYPE,
    secure: true,
    transformation: [THUMBNAIL_TRANSFORM]
  });
}

/**
 * Confirms a client-supplied secure_url points at this Cloudinary account and
 * names the expected asset.
 *
 * Cloudinary returns secure_url as
 * https://res.cloudinary.com/<cloud>/image/upload/v<version>/<public_id>.<ext>
 * so the version segment is optional and must be stripped before matching.
 */
function isOursSecureUrl(secureUrl, publicId) {
  if (typeof secureUrl !== 'string' || secureUrl.length === 0) {
    return false;
  }

  let url;
  try {
    url = new URL(secureUrl);
  } catch {
    return false;
  }

  if (url.protocol !== 'https:' || url.hostname !== 'res.cloudinary.com') {
    return false;
  }

  const expectedPrefix = `/${cloudName}/${RESOURCE_TYPE}/upload/`;
  if (!url.pathname.startsWith(expectedPrefix)) {
    return false;
  }

  let remainder = url.pathname.slice(expectedPrefix.length).replace(/^v\d+\//, '');
  if (remainder === publicId) {
    return true;
  }

  // Tolerate the format extension, e.g. "<public_id>.jpg". Strip only the last
  // segment so a public_id containing dots cannot be partially matched.
  const dot = remainder.lastIndexOf('.');
  if (dot > 0) {
    remainder = remainder.slice(0, dot);
  }

  return remainder === publicId;
}

/**
 * Deletes assets by explicit public_id, one API call per id.
 *
 * Never deletes by folder prefix and never touches an id that is not in the
 * issued registry, so pre-existing seed rows and other people's assets are out
 * of reach. Failures are logged and swallowed: cleanup runs while an original
 * error is already propagating, and must not replace it.
 */
async function destroyAssets(publicIds) {
  const ids = [...new Set(publicIds)].filter(
    (publicId) => typeof publicId === 'string' && PUBLIC_ID_PATTERN.test(publicId) && isIssuedPublicId(publicId)
  );

  if (ids.length === 0) {
    return { attempted: 0, destroyed: 0, skipped: publicIds.length, failures: [] };
  }

  const results = await Promise.allSettled(
    ids.map((publicId) =>
      cloudinary.uploader
        .destroy(publicId, { resource_type: RESOURCE_TYPE, invalidate: true })
        .then((result) => {
          if (!result || result.result !== 'ok') {
            throw new Error(`unexpected destroy result: ${JSON.stringify(result)}`);
          }
          return publicId;
        })
    )
  );

  const failures = [];
  let destroyed = 0;

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      destroyed += 1;
    } else {
      failures.push({ public_id: ids[index], error: result.reason?.message || String(result.reason) });
    }
  });

  failures.forEach(({ public_id, error }) => {
    console.error(`[cloudinary] failed to destroy ${public_id}: ${error}`);
  });

  return { attempted: ids.length, destroyed, skipped: publicIds.length - ids.length, failures };
}

module.exports = {
  ALLOWED_FORMATS,
  FOLDER,
  MAX_PUBLIC_ID_LENGTH,
  PUBLIC_ID_PATTERN,
  PUBLIC_ID_PREFIX,
  REGISTRY_TTL_MS,
  RESOURCE_TYPE,
  buildImageUrl,
  buildSignatureParams,
  buildThumbnailUrl,
  destroyAssets,
  forgetExpiredPublicIds,
  isConfigured,
  isIssuedPublicId,
  isOursSecureUrl,
  mintPublicId
};
