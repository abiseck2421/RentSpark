require('dotenv').config();
const pool = require('../db');

const IMAGES_PER_PROPERTY = 6;
const FULL_SIZE = '1200/900';
const THUMB_SIZE = '600/450';

const buildUrls = (propertyId, index) => {
  const seed = `rentspark-${propertyId}-${index}`;
  return {
    image_url: `https://picsum.photos/seed/${seed}/${FULL_SIZE}`,
    thumbnail_url: `https://picsum.photos/seed/${seed}/${THUMB_SIZE}`
  };
};

async function main() {
  const reset = process.argv.includes('--reset');
  const connection = await pool.getConnection();

  let inserted = 0;
  let skipped = 0;
  let total = 0;

  try {
    await connection.beginTransaction();

    if (reset) {
      const [result] = await connection.query('DELETE FROM property_images');
      console.log(`[seed] --reset: deleted ${result.affectedRows} row(s)`);
    }

    const [properties] = await connection.query('SELECT id, title FROM properties ORDER BY id');
    total = properties.length;
    const [existing] = await connection.query('SELECT DISTINCT property_id FROM property_images');
    const alreadySeeded = new Set(existing.map(row => row.property_id));

    for (const property of properties) {
      if (alreadySeeded.has(property.id)) {
        skipped += 1;
        continue;
      }

      for (let i = 1; i <= IMAGES_PER_PROPERTY; i += 1) {
        const { image_url, thumbnail_url } = buildUrls(property.id, i);
        await connection.execute(
          `INSERT INTO property_images
             (property_id, public_id, image_url, thumbnail_url, alt_text, is_cover, sort_order)
           VALUES (?, NULL, ?, ?, ?, ?, ?)`,
          [
            property.id,
            image_url,
            thumbnail_url,
            `${property.title} - photo ${i}`,
            i === 1,
            i
          ]
        );
        inserted += 1;
      }
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    console.error(`[seed] failed and rolled back: ${error.message}`);
    process.exitCode = 1;
  } finally {
    connection.release();
    await pool.end();
  }

  console.log(`[seed] properties=${total} inserted=${inserted} skipped=${skipped}`);
}

main();
