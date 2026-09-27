const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  RESOURCE_TYPE,
  buildSignatureParams,
  isConfigured
} = require('../lib/cloudinary');

const router = express.Router();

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

module.exports = router;
