const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  MAX_PUBLIC_ID_LENGTH,
  PUBLIC_ID_PATTERN,
  RESOURCE_TYPE,
  buildSignatureParams,
  destroyAssets,
  isConfigured
} = require('../lib/cloudinary');
const { findPersistedPublicIds } = require('../lib/propertyImages');

const router = express.Router();

// Matches MAX_IMAGES in lib/propertyImages.js: a full 15-photo publish that
// fails after every upload can legitimately ask for all 15 back.
const MAX_CLEANUP_IDS = 15;

// TODO: this endpoint is unauthenticated and only rate limited. Once auth
// exists, require a session and check that the caller may create a property
// before issuing a signature. Rate limiting is a stopgap, not authorisation.
const signatureLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({ success: false, error: 'Too many upload signature requests. Please try again later.' });
  }
});

// POST /api/uploads/signature
// Hands the client a short-lived signed payload for a single direct-to-Cloudinary
// upload. The public_id is minted here rather than chosen by the client, which
// is what makes the rollback path in lib/cloudinary.js safe.
router.post('/signature', signatureLimiter, (req, res) => {
  if (!isConfigured) {
    return res.status(503).json({
      success: false,
      error: 'Image uploads are not configured on this server.'
    });
  }

  try {
    const { signature, timestamp, public_id: publicId, allowed_formats: allowedFormats } = buildSignatureParams();

    // CLOUDINARY_API_SECRET is deliberately absent from this payload, and so is
    // `folder`: the signed public_id is already folder-qualified, and echoing a
    // folder back would make Cloudinary prefix the path a second time.
    return res.json({
      success: true,
      data: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        timestamp,
        signature,
        publicId,
        resourceType: RESOURCE_TYPE,
        allowedFormats: allowedFormats.split(','),
        uploadUrl: `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/${RESOURCE_TYPE}/upload`
      }
    });
  } catch (error) {
    console.error('Error generating upload signature:', error);
    return res.status(500).json({ success: false, error: 'Could not generate an upload signature.' });
  }
});

// POST /api/uploads/cleanup
// Destroys assets from a publish that failed part-way, so a failure on photo 9
// of 15 does not strand the first 8 in the account forever.
//
// Two independent guards keep this from becoming an arbitrary-asset-delete
// primitive, and both must pass before anything is destroyed:
//
//   1. PUBLIC_ID_PATTERN rejects any id this server did not mint the shape of.
//   2. destroyAssets additionally requires the id to be in the issued-id
//      registry, so even a well-formed id from a previous process or an
//      expired entry is refused.
//
// Persisted ids are excluded before destroyAssets is reached, so an image
// already attached to a property can never be destroyed through this route.
// Deletion is always by explicit public_id; there is no folder or prefix path.
const cleanupLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({ success: false, error: 'Too many upload cleanup requests. Please try again later.' });
  }
});

router.post('/cleanup', cleanupLimiter, async (req, res) => {
  if (!isConfigured) {
    return res.status(503).json({
      success: false,
      error: 'Image uploads are not configured on this server.'
    });
  }

  const publicIds = req.body?.public_ids;

  if (!Array.isArray(publicIds) || publicIds.length === 0) {
    return res.status(400).json({ success: false, error: 'public_ids must be a non-empty array' });
  }

  if (publicIds.length > MAX_CLEANUP_IDS) {
    return res
      .status(400)
      .json({ success: false, error: `public_ids must contain at most ${MAX_CLEANUP_IDS} items` });
  }

  if (!publicIds.every(id => typeof id === 'string' && id.length <= MAX_PUBLIC_ID_LENGTH && PUBLIC_ID_PATTERN.test(id))) {
    return res.status(400).json({ success: false, error: 'public_ids contains an id this server did not issue' });
  }

  try {
    // Anything already attached to a property is spared, so a re-sent id
    // belonging to an earlier listing survives the rollback.
    const persisted = await findPersistedPublicIds(publicIds);
    const orphans = publicIds.filter(publicId => !persisted.has(publicId));
    const spared = publicIds.length - orphans.length;

    if (orphans.length === 0) {
      return res.json({
        success: true,
        data: { requested: publicIds.length, destroyed: 0, spared, skipped: 0, failures: [] }
      });
    }

    const report = await destroyAssets(orphans);

    return res.json({
      success: true,
      data: { requested: publicIds.length, destroyed: report.destroyed, spared, skipped: report.skipped, failures: report.failures }
    });
  } catch (error) {
    console.error('Error cleaning up uploaded assets:', error);
    return res.status(500).json({ success: false, error: 'Could not clean up uploaded assets.' });
  }
});

module.exports = router;
