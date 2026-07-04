const { initDatabase, run, sampleProducts } = require('./config/database');

const importData = async () => {
  try {
    await initDatabase();
    const existing = await require('./config/database').get('SELECT COUNT(*) AS count FROM products');
    if (existing && existing.count > 0) {
      console.log(`Database already has ${existing.count} products. Skipping seed.`);
      process.exit(0);
    }
    for (const item of sampleProducts) {
      await run(
        'INSERT INTO products (name, description, category, price, image, stock, rating, reviews, featured, badge, images) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [item.name, item.description, item.category, item.price, item.image, item.stock, item.rating, item.reviews, item.featured, item.badge, JSON.stringify(item.images || [item.image])]
      );
    }
    console.log(`${sampleProducts.length} sample products imported!`);
    process.exit(0);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

importData();