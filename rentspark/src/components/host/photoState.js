/**
 * Photo list state for the host wizard, kept as pure functions so the index
 * and ordering rules can be reasoned about (and tested) without a DOM.
 *
 * The list is always dense and always ordered: index 0 is the cover, and every
 * other index is the photo's position in the published gallery. An earlier
 * version used a sparse fixed-length array and removed entries with filter(),
 * which shifted later indices down and made replace/reorder/cover act on the
 * wrong photo. Every function here takes a dense array and returns a dense one.
 */

export const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp', 'avif'];
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_PHOTOS = 15;
export const MIN_PHOTOS = 5;

export function fileExtension(name) {
  const value = String(name || '');
  const dot = value.lastIndexOf('.');
  return dot === -1 ? '' : value.slice(dot + 1).toLowerCase();
}

const formatMb = bytes => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

/**
 * Returns a user-facing reason the file cannot be uploaded, or null when it is
 * acceptable. The format list mirrors ALLOWED_FORMATS in
 * backend/lib/cloudinary.js, which Cloudinary enforces on upload.
 */
export function describeInvalidFile(file) {
  if (!file) return 'No file selected.';

  if (!ALLOWED_FORMATS.includes(fileExtension(file.name))) {
    return `"${file.name}" is not a supported image format. Use ${ALLOWED_FORMATS.join(', ')}.`;
  }

  if (file.size > MAX_FILE_BYTES) {
    return `"${file.name}" is ${formatMb(file.size)}, which is over the 10 MB limit.`;
  }

  return null;
}

export const isAcceptedFile = file => describeInvalidFile(file) === null;

export function partitionFiles(files) {
  const accepted = [];
  const invalid = [];
  for (const file of files) {
    (isAcceptedFile(file) ? accepted : invalid).push(file);
  }
  return { accepted, invalid };
}

/**
 * Applies a file selection to the list.
 *
 * `mode` distinguishes the two intents that used to be indistinguishable, which
 * is what made an earlier version destroy the wrong photo:
 *
 *   'append'  - the Add Photo button. Entries are inserted at startIndex
 *               (the end of the list in practice) and the list grows.
 *   'replace' - the Change image action on one slot. That slot is overwritten
 *               and the list keeps its length; if the user picked several
 *               files, the extras are inserted straight after it.
 *
 * Never exceeds maxPhotos. Callers must revoke `displaced` previews and the
 * previews of `entries` beyond `used`, which is why those are reported.
 */
export function applyFileSelection(prev, entries, startIndex, mode, maxPhotos = MAX_PHOTOS) {
  const replacing = mode === 'replace' && startIndex >= 0 && startIndex < prev.length;

  if (!entries.length) {
    return { images: prev, used: 0, dropped: 0, displaced: [] };
  }

  const capacity = Math.max(0, maxPhotos - prev.length + (replacing ? 1 : 0));
  const used = entries.slice(0, capacity);

  if (!used.length) {
    return { images: prev, used: 0, dropped: entries.length, displaced: [] };
  }

  const displaced = replacing && prev[startIndex]?.preview ? [prev[startIndex].preview] : [];
  const next = [...prev];

  if (replacing) {
    next.splice(startIndex, 1, ...used);
  } else {
    next.splice(Math.max(0, Math.min(startIndex, next.length)), 0, ...used);
  }

  return { images: next, used: used.length, dropped: entries.length - used.length, displaced };
}

export function removePhoto(prev, index) {
  if (index < 0 || index >= prev.length) return prev;
  const next = [...prev];
  next.splice(index, 1);
  return next;
}

/** Moves one step through the list. Out-of-range moves are a no-op. */
export function movePhoto(prev, index, direction) {
  const target = index + direction;
  if (index < 0 || index >= prev.length || target < 0 || target >= prev.length) return prev;
  const next = [...prev];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  return next;
}

/**
 * Promotes one photo to the cover. The remaining photos keep their relative
 * order, so choosing a cover never reshuffles the rest of the gallery.
 */
export function makeCoverPhoto(prev, index) {
  if (index <= 0 || index >= prev.length) return prev;
  const next = [...prev];
  const [picked] = next.splice(index, 1);
  next.unshift(picked);
  return next;
}

export function releasePreviews(photos) {
  for (const photo of photos) {
    if (photo?.preview) URL.revokeObjectURL(photo.preview);
  }
}

/** Shape sent in the property creation payload, mirroring the server default. */
export function buildImageEntry(uploaded, title, index) {
  return {
    public_id: uploaded.public_id,
    secure_url: uploaded.secure_url,
    alt_text: `${String(title || '').trim()} - photo ${index + 1}`,
  };
}
