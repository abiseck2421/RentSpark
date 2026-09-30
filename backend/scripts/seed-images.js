require('dotenv').config();
const pool = require('../db');

const IMAGES_PER_PROPERTY = 6;
const FULL_SIZE = '1200/900';

// Seed rows point at picsum, not at this Cloudinary account, so they get a
// deterministic marker in the now-NOT-NULL public_id column rather than a real
// asset id. The marker deliberately fails PUBLIC_ID_PATTERN, so
// deriveThumbnailUrl() in lib/propertyImages.js skips the Cloudinary rebuild
// and these rows keep serving their stored image_url instead of a 404.
//
// It is still unique per row, which the public_id unique constraint requires.
const buildSeedRow = (propertyId, index) => {
  const seed = `rentspark-${propertyId}-${index}`;
  return {
    public_id: `seed/picsum/${seed}`,
    image_url: `https://picsum.photos/seed/${seed}/${FULL_SIZE}`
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
        const { public_id: publicId, image_url: imageUrl } = buildSeedRow(property.id, i);
        await connection.execute(
          `INSERT INTO property_images
             (property_id, public_id, image_url, alt_text, is_cover, sort_order)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [property.id, publicId, imageUrl, `${property.title} - photo ${i}`, i === 1, i]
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
