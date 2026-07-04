const { initDatabase, all, get } = require('./server/config/database');
initDatabase().then(async () => {
  const tables = await all("SELECT name FROM sqlite_master WHERE type='table'");
  console.log('Tables:', tables.map(t => t.name));
  const count = await get('SELECT COUNT(*) as c FROM products');
  console.log('Product count:', count.c);
  if (count.c > 0) {
    const sample = await all('SELECT id,name,category,price,stock FROM products LIMIT 5');
    console.log('Sample:', JSON.stringify(sample));
  } else {
    console.log('Products table is empty');
  }
}).catch(e => console.error('Error:', e));
