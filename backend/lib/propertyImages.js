const pool = require('../db');

const SELECT_COLUMNS = 'id, image_url, thumbnail_url, alt_text, is_cover, sort_order';
const ORDER = 'is_cover DESC, sort_order ASC, id ASC';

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

module.exports = { getImagesForProperty, getCoversForProperties };
