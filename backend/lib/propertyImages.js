const pool = require('../db');
const { buildImageUrl, buildThumbnailUrl, isIssuedPublicId, isOursSecureUrl, PUBLIC_ID_PATTERN } = require('./cloudinary');

const SELECT_COLUMNS = 'id, image_url, thumbnail_url, alt_text, is_cover, sort_order';
const ORDER = 'is_cover DESC, sort_order ASC, id ASC';

const MAX_IMAGES = 15;
const ALT_TEXT_MAX_LENGTH = 255;
const IMAGE_URL_MAX_LENGTH = 500;

function toImage(row) {
  return {
    id: row.id,
    image_url: row.image_url,
    thumbnail_url: row.thumbnail_url || row.image_url,
    alt_text: row.alt_text,
    is_cover: Boolean(row.is_cover),
    sort_order: row.sort_order
  };
}

async function getImagesForProperty(propertyId) {
  const [rows] = await pool.execute(
    `SELECT ${SELECT_COLUMNS} FROM property_images WHERE property_id = ? ORDER BY ${ORDER}`,
    [propertyId]
  );

  return rows.map(toImage);
}

async function getCoversForProperties(propertyIds) {
  if (!propertyIds.length) return new Map();

  const placeholders = propertyIds.map(() => '?').join(', ');
  const [rows] = await pool.query(
    `SELECT property_id, thumbnail_url, image_url
     FROM (
       SELECT property_id, thumbnail_url, image_url,
              ROW_NUMBER() OVER (PARTITION BY property_id ORDER BY ${ORDER}) AS rn
       FROM property_images
       WHERE property_id IN (${placeholders})
     ) ranked
     WHERE rn = 1`,
    propertyIds
  );

  return new Map(rows.map(row => [row.property_id, row.thumbnail_url || row.image_url]));
}

/**
 * The column is varchar(255) and the server runs in STRICT_TRANS_TABLES, so an
 * over-length value raises ER_DATA_TOO_LONG rather than being truncated. The
 * generated default is clipped; a user-supplied value is rejected outright.
 */
function clipAltText(value) {
  return value.slice(0, ALT_TEXT_MAX_LENGTH);
}

function defaultAltText(title, index) {
  return clipAltText(`${title} - photo ${index + 1}`);
}

function toPublicIdSet(executor, publicIds) {
  if (!publicIds.length) return Promise.resolve(new Set());

  const placeholders = publicIds.map(() => '?').join(', ');
  return executor
    .query(`SELECT public_id FROM property_images WHERE public_id IN (${placeholders})`, publicIds)
    .then(([rows]) => new Set(rows.map(row => row.public_id)));
}

/**
 * Validates the incoming `images` array and returns fully server-derived rows.
 *
 * Nothing the client sends about URLs, ordering or cover status is trusted for
 * storage: image_url and thumbnail_url are rebuilt from public_id, sort_order
 * follows submission order, and at most one cover is honoured. Any duplicate
 * or already-persisted public_id is reported so the caller can reject the
 * request before a transaction is opened.
 */
function validateImagePayload(images, { title, isPersisted }) {
  const errors = [];

  if (images === undefined || images === null) {
    return { images: [], errors, duplicates: new Set() };
  }

  if (!Array.isArray(images)) {
    return { images: [], errors: ['images must be an array'], duplicates: new Set() };
  }

  if (images.length > MAX_IMAGES) {
    return { images: [], errors: [`images must contain at most ${MAX_IMAGES} items`], duplicates: new Set() };
  }

  const seen = new Set();
  const duplicates = new Set();
  let coverCount = 0;

  const parsed = images.map((image, index) => {
    const label = `images[${index}]`;

    if (!image || typeof image !== 'object' || Array.isArray(image)) {
      errors.push(`${label} must be an object`);
      return null;
    }

    const { public_id: publicId, secure_url: secureUrl, alt_text: altText } = image;

    if (typeof publicId !== 'string' || publicId.length === 0) {
      errors.push(`${label}.public_id is required`);
      return null;
    }

    if (!PUBLIC_ID_PATTERN.test(publicId)) {
      errors.push(`${label}.public_id was not issued by this server`);
      return null;
    }

    if (!isIssuedPublicId(publicId)) {
      errors.push(`${label}.public_id is unknown or has expired`);
      return null;
    }

    if (seen.has(publicId)) {
      duplicates.add(publicId);
      errors.push(`${label}.public_id is duplicated in this request`);
      return null;
    }
    seen.add(publicId);

    if (isPersisted(publicId)) {
      duplicates.add(publicId);
      errors.push(`${label}.public_id is already attached to a property`);
      return null;
    }

    // Optional: when supplied it must point at our cloud and name this asset.
    // The stored URLs are rebuilt from public_id regardless.
    if (secureUrl !== undefined && secureUrl !== null) {
      if (typeof secureUrl !== 'string' || !isOursSecureUrl(secureUrl, publicId)) {
        errors.push(`${label}.secure_url does not match ${publicId} on this Cloudinary account`);
        return null;
      }
    }

    let resolvedAltText;
    if (altText === undefined || altText === null || altText === '') {
      resolvedAltText = defaultAltText(title, index);
    } else if (typeof altText !== 'string') {
      errors.push(`${label}.alt_text must be a string`);
      return null;
    } else if (altText.length > ALT_TEXT_MAX_LENGTH) {
      errors.push(`${label}.alt_text must be at most ${ALT_TEXT_MAX_LENGTH} characters`);
      return null;
    } else {
      resolvedAltText = altText;
    }

    const isCover = image.is_cover === true || image.is_cover === 1;
    if (isCover) {
      coverCount += 1;
      if (coverCount > 1) {
        errors.push('only one image may be marked as the cover');
        return null;
      }
    }

    const imageUrl = buildImageUrl(publicId);
    const thumbnailUrl = buildThumbnailUrl(publicId);

    if (imageUrl.length > IMAGE_URL_MAX_LENGTH || thumbnailUrl.length > IMAGE_URL_MAX_LENGTH) {
      errors.push(`${label} generated a URL longer than ${IMAGE_URL_MAX_LENGTH} characters`);
      return null;
    }

    return {
      public_id: publicId,
      image_url: imageUrl,
      thumbnail_url: thumbnailUrl,
      alt_text: resolvedAltText,
      is_cover: isCover,
      sort_order: index + 1
    };
  });

  const valid = parsed.filter(Boolean);

  // Hard invariant: a payload that failed validation yields no usable rows, so a
  // caller can never persist a partially-valid set.
  if (errors.length > 0) {
    return { images: [], errors, duplicates };
  }

  // Server assigns the cover when the client nominated none.
  if (valid.length > 0 && coverCount === 0) {
    valid[0].is_cover = true;
  }

  return { images: valid, errors, duplicates };
}

async function validateImagesForCreate(images, title, executor = pool) {
  const publicIds = Array.isArray(images)
    ? images.filter(image => image && typeof image.public_id === 'string').map(image => image.public_id)
    : [];

  const persisted = await toPublicIdSet(executor, publicIds);

  return validateImagePayload(images, {
    title,
    isPersisted: (publicId) => persisted.has(publicId)
  });
}

/**
 * Inserts image rows using the caller's connection so the rows commit or roll
 * back with the property. Returns the stored rows in the same shape the read
 * helpers return.
 */
async function insertImages(connection, propertyId, images) {
  if (!images.length) return [];

  const values = images.map(image => [
    propertyId,
    image.public_id,
    image.image_url,
    image.thumbnail_url,
    image.alt_text,
    image.is_cover ? 1 : 0,
    image.sort_order
  ]);

  const [result] = await connection.query(
    `INSERT INTO property_images
       (property_id, public_id, image_url, thumbnail_url, alt_text, is_cover, sort_order)
     VALUES ?`,
    [values]
  );

  return images.map((image, index) => ({
    id: result.insertId + index,
    image_url: image.image_url,
    thumbnail_url: image.thumbnail_url,
    alt_text: image.alt_text,
    is_cover: Boolean(image.is_cover),
    sort_order: image.sort_order
  }));
}

/**
 * Public_ids already stored against some property. Rollback uses this so a
 * re-sent id belonging to an earlier property is never destroyed.
 */
async function findPersistedPublicIds(publicIds, executor = pool) {
  return toPublicIdSet(executor, publicIds);
}

module.exports = {
  ALT_TEXT_MAX_LENGTH,
  MAX_IMAGES,
  clipAltText,
  defaultAltText,
  findPersistedPublicIds,
  getCoversForProperties,
  getImagesForProperty,
  insertImages,
  validateImagePayload,
  validateImagesForCreate
};
