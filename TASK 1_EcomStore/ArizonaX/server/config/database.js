const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3');

const dbDirectory = path.join(__dirname, '..', '..', 'database');
const dbPath = path.join(dbDirectory, 'arizonax.db');

if (!fs.existsSync(dbDirectory)) {
  fs.mkdirSync(dbDirectory, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error('SQLite initialization error:', err.message);
});

const run = (sql, params = []) => new Promise((resolve, reject) => {
  db.run(sql, params, function (err) {
    if (err) return reject(err);
    resolve({ lastID: this.lastID, changes: this.changes });
  });
});

const get = (sql, params = []) => new Promise((resolve, reject) => {
  db.get(sql, params, (err, row) => {
    if (err) return reject(err);
    resolve(row);
  });
});

const all = (sql, params = []) => new Promise((resolve, reject) => {
  db.all(sql, params, (err, rows) => {
    if (err) return reject(err);
    resolve(rows);
  });
});

const exec = (sql) => new Promise((resolve, reject) => {
  db.exec(sql, (err) => {
    if (err) return reject(err);
    resolve();
  });
});

const CATEGORIES = ['Electronics', 'Accessories', 'Travel', 'Wearables', 'Office', 'Gaming'];

const slugify = (str) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const VIEW_LABELS = ['Front View', 'Side View', 'Detail View', 'Lifestyle', 'Angle View'];

const hashStr = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = ((h << 5) - h) + s.charCodeAt(i); h |= 0; }
  return Math.abs(h);
};

const escXml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const makeProductSVG = (productName, viewLabel) => {
  const h = hashStr(productName || 'Product');
  const hue1 = h % 360;
  const hue2 = (h * 137) % 360;
  const name = escXml(productName || 'ArizonaX Product');
  const safeId = `g${hue1}`;

  let extra = '';
  if (viewLabel === 'Side View') {
    extra = `<ellipse cx="480" cy="300" rx="140" ry="100" fill="none" stroke="hsl(${hue1},50%,30%)" stroke-width="1" opacity="0.25"/>
      <rect x="520" y="220" width="160" height="120" rx="8" fill="hsl(${hue1},40%,20%)" opacity="0.3"/>`;
  } else if (viewLabel === 'Detail View') {
    extra = `<circle cx="400" cy="300" r="130" fill="none" stroke="hsl(${hue2},50%,35%)" stroke-width="2" opacity="0.2"/>
      <circle cx="400" cy="300" r="110" fill="none" stroke="hsl(${hue1},45%,40%)" stroke-width="1" opacity="0.15"/>`;
  } else if (viewLabel === 'Lifestyle') {
    extra = `<rect x="120" y="180" width="560" height="240" rx="12" fill="hsl(${hue2},25%,10%)" opacity="0.4"/>
      <rect x="140" y="200" width="520" height="200" rx="8" fill="hsl(${hue1},20%,8%)" opacity="0.3"/>
      <circle cx="300" cy="280" r="30" fill="hsl(${hue1},50%,45%)" opacity="0.2"/>
      <circle cx="500" cy="320" r="20" fill="hsl(${hue2},40%,40%)" opacity="0.2"/>`;
  } else if (viewLabel === 'Angle View') {
    extra = `<polygon points="250,170 550,230 530,390 270,330" fill="none" stroke="hsl(${hue1},40%,25%)" stroke-width="1" opacity="0.2"/>
      <polygon points="280,200 510,250 490,360 300,310" fill="hsl(${hue2},30%,15%)" opacity="0.15"/>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <defs>
    <linearGradient id="bg${safeId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:hsl(${hue1},30%,8%)"/>
      <stop offset="100%" style="stop-color:hsl(${hue2},25%,12%)"/>
    </linearGradient>
    <linearGradient id="gl${safeId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:hsl(${hue1},60%,50%);stop-opacity:0.15"/>
      <stop offset="100%" style="stop-color:hsl(${hue2},50%,40%);stop-opacity:0.05"/>
    </linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#bg${safeId})" rx="0"/>
  <rect x="60" y="60" width="680" height="480" rx="20" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
  <rect x="100" y="140" width="600" height="320" rx="16" fill="url(#gl${safeId})"/>
  <circle cx="400" cy="300" r="80" fill="none" stroke="hsl(${hue1},50%,40%)" stroke-width="1" opacity="0.3"/>
  <circle cx="400" cy="300" r="50" fill="none" stroke="hsl(${hue2},40%,35%)" stroke-width="1" opacity="0.2"/>
  ${extra ? extra + '\n  ' : ''}<text x="400" y="270" fill="#ffffff" font-family="Inter, sans-serif" font-size="20" font-weight="600" dominant-baseline="middle" text-anchor="middle" opacity="0.9">${name}</text>
  <text x="400" y="330" fill="rgba(255,255,255,0.35)" font-family="Inter, sans-serif" font-size="14" dominant-baseline="middle" text-anchor="middle">${viewLabel}</text>
  <text x="400" y="560" fill="rgba(255,255,255,0.2)" font-family="Inter, sans-serif" font-size="11" letter-spacing="2" text-anchor="middle">ARIZONAX</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const generateProductImages = (productName) => {
  return VIEW_LABELS.map((label) => makeProductSVG(productName, label));
};

const sampleProducts = [
  { name: 'ArizonaX Wireless Earbuds Pro', category: 'Electronics', description: 'Premium wireless earbuds with active noise cancellation, 24h battery life, and IPX5 water resistance.', price: 179.99, stock: 45, rating: 4, reviews: 128, image: 'https://images.unsplash.com/photo-1590658268037-6bf12f032f55?auto=format&fit=crop&w=800&q=80', featured: 1, badge: 'Best Seller' },
  { name: 'ArizonaX Smartwatch Ultra', category: 'Wearables', description: 'Advanced smartwatch with GPS, heart rate monitor, SpO2 tracking, and 14-day battery life.', price: 249.99, stock: 30, rating: 5, reviews: 89, image: 'https://images.unsplash.com/photo-1546868871-af0de0ae72cf?auto=format&fit=crop&w=800&q=80', featured: 1, badge: 'New' },
  { name: 'ArizonaX Laptop Stand Pro', category: 'Office', description: 'Ergonomic aluminum laptop stand with adjustable height, cable management, and cooling vents.', price: 79.99, stock: 62, rating: 4, reviews: 215, image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80', featured: 1, badge: '' },
  { name: 'ArizonaX Travel Backpack', category: 'Travel', description: 'Lightweight carry-on backpack with TSA-friendly laptop compartment, USB charging port, and anti-theft design.', price: 119.99, stock: 38, rating: 4, reviews: 176, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80', featured: 1, badge: 'Best Seller' },
  { name: 'ArizonaX Gaming Mouse', category: 'Gaming', description: 'Ultra-light gaming mouse with 25K DPI optical sensor, 8 programmable buttons, and RGB lighting.', price: 69.99, stock: 55, rating: 5, reviews: 342, image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Leather Wallet', category: 'Accessories', description: 'Genuine leather bifold wallet with RFID blocking, 6 card slots, and a coin pocket.', price: 49.99, stock: 90, rating: 4, reviews: 67, image: 'https://images.unsplash.com/photo-1606503825008-909a67e63c3d?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Bluetooth Speaker', category: 'Electronics', description: 'Portable waterproof speaker with 360° sound, 20h battery, and built-in microphone.', price: 89.99, stock: 40, rating: 4, reviews: 154, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80', featured: 0, badge: 'Sale' },
  { name: 'ArizonaX Fitness Band', category: 'Wearables', description: 'Slim fitness tracker with step counter, sleep monitoring, heart rate, and 7-day battery.', price: 59.99, stock: 75, rating: 3, reviews: 201, image: 'https://images.unsplash.com/photo-1575311373937-040b8e3fd6ce?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Carry-On Luggage', category: 'Travel', description: 'Hard-shell carry-on suitcase with 360° spinner wheels, TSA lock, and expandable storage.', price: 159.99, stock: 25, rating: 5, reviews: 312, image: 'https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=800&q=80', featured: 1, badge: 'Best Seller' },
  { name: 'ArizonaX Mechanical Keyboard', category: 'Gaming', description: 'RGB mechanical keyboard with Cherry MX switches, programmable macros, and aircraft-grade aluminum frame.', price: 129.99, stock: 33, rating: 5, reviews: 267, image: 'https://images.unsplash.com/photo-1541140532154-b024d1c0a78c?auto=format&fit=crop&w=800&q=80', featured: 1, badge: 'New' },
  { name: 'ArizonaX Phone Case', category: 'Accessories', description: 'Impact-resistant phone case with military-grade drop protection and magnetic wallet attachment.', price: 29.99, stock: 200, rating: 4, reviews: 433, image: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Smart Ring', category: 'Wearables', description: 'Minimal smart ring tracking sleep, activity, heart rate, and stress levels with medical-grade sensors.', price: 199.99, stock: 15, rating: 4, reviews: 42, image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80', featured: 0, badge: 'New' },
  { name: 'ArizonaX Monitor Stand', category: 'Office', description: 'Dual monitor stand with gas spring arms, cable management, and VESA compatibility up to 32".', price: 149.99, stock: 22, rating: 4, reviews: 98, image: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Gaming Headset', category: 'Gaming', description: 'Surround sound gaming headset with noise-cancelling mic, memory foam ear cushions, and RGB lighting.', price: 99.99, stock: 41, rating: 4, reviews: 189, image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Sunglasses', category: 'Accessories', description: 'Polarized UV400 sunglasses with lightweight titanium frame and scratch-resistant lenses.', price: 89.99, stock: 55, rating: 4, reviews: 73, image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Wireless Charger', category: 'Electronics', description: 'Fast wireless charging pad with 15W output, LED indicator, and compatible with all Qi devices.', price: 34.99, stock: 100, rating: 4, reviews: 256, image: 'https://images.unsplash.com/photo-1591206521749-3f8651d9b167?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Running Shoes', category: 'Wearables', description: 'Lightweight running shoes with responsive cushioning, breathable mesh upper, and reflective details.', price: 139.99, stock: 48, rating: 5, reviews: 310, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', featured: 1, badge: 'Best Seller' },
  { name: 'ArizonaX Whiteboard', category: 'Office', description: 'Large magnetic whiteboard with aluminum frame, marker tray, and easy-mount hardware.', price: 54.99, stock: 35, rating: 3, reviews: 44, image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Travel Pillow', category: 'Travel', description: 'Memory foam travel pillow with washable cover, carrying case, and adjustable support strap.', price: 29.99, stock: 85, rating: 3, reviews: 122, image: 'https://images.unsplash.com/photo-1548133464-29d1a5ef5f5c?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Gaming Controller', category: 'Gaming', description: 'Wireless gaming controller with haptic feedback, adaptive triggers, and 40h battery life.', price: 74.99, stock: 60, rating: 4, reviews: 198, image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Watch Band', category: 'Accessories', description: 'Interchangeable silicone watch band with quick-release pins for 38-44mm smartwatches.', price: 19.99, stock: 180, rating: 4, reviews: 87, image: 'https://images.unsplash.com/photo-1607083206968-0f4e81b7d3cf?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Yoga Mat', category: 'Wearables', description: 'Premium non-slip yoga mat with alignment lines, 6mm thickness, and carrying strap.', price: 39.99, stock: 70, rating: 4, reviews: 231, image: 'https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Desk Lamp', category: 'Office', description: 'LED desk lamp with adjustable color temperature, brightness levels, and USB charging port.', price: 64.99, stock: 52, rating: 4, reviews: 119, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Backpack', category: 'Accessories', description: 'Urban daypack with padded laptop sleeve, water bottle holder, and breathable back panel.', price: 69.99, stock: 65, rating: 4, reviews: 148, image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Webcam 4K', category: 'Electronics', description: '4K webcam with auto-focus, built-in ring light, noise-cancelling mic, and privacy shutter.', price: 109.99, stock: 20, rating: 4, reviews: 77, image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Smart Glasses', category: 'Wearables', description: 'Audio smart glasses with open-ear speakers, touch controls, and blue light filtering lenses.', price: 179.99, stock: 12, rating: 3, reviews: 34, image: 'https://images.unsplash.com/photo-1575311373937-040b8e3fd6ce?auto=format&fit=crop&w=800&q=80', featured: 0, badge: 'New' },
  { name: 'ArizonaX Gaming Chair', category: 'Gaming', description: 'Ergonomic gaming chair with lumbar support, adjustable armrests, and 180° recline.', price: 349.99, stock: 10, rating: 5, reviews: 156, image: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=800&q=80', featured: 1, badge: 'Best Seller' },
  { name: 'ArizonaX Beanie Hat', category: 'Accessories', description: 'Cashmere-blend beanie hat with ribbed knit, foldable brim, and embroidered logo.', price: 34.99, stock: 88, rating: 4, reviews: 52, image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Noise Sensor', category: 'Electronics', description: 'Smart noise monitoring device for offices with real-time decibel display and app alerts.', price: 49.99, stock: 16, rating: 3, reviews: 28, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Posture Corrector', category: 'Wearables', description: 'Smart posture corrector with gentle vibration reminders, comfortable elastic band, and app tracking.', price: 44.99, stock: 58, rating: 4, reviews: 91, image: 'https://images.unsplash.com/photo-1575311373937-040b8e3fd6ce?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Cable Management Kit', category: 'Office', description: 'Complete cable management kit with clips, sleeves, ties, and labels for a clean desk setup.', price: 18.99, stock: 140, rating: 4, reviews: 189, image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Packing Cubes', category: 'Travel', description: 'Set of 4 packing cubes in mesh fabric for organized luggage packing and compression.', price: 32.99, stock: 100, rating: 4, reviews: 234, image: 'https://images.unsplash.com/photo-1581606789028-ae2cb42f14da?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX RGB Light Strip', category: 'Gaming', description: 'Addressable RGB LED strip with 16M colors, music sync, and app control for gaming setups.', price: 29.99, stock: 82, rating: 4, reviews: 312, image: 'https://images.unsplash.com/photo-1541140532154-b024d1c0a78c?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Keychain', category: 'Accessories', description: 'Minimalist titanium keychain with quick-release carabiner, bottle opener, and pry bar.', price: 16.99, stock: 220, rating: 4, reviews: 104, image: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX E-Reader', category: 'Electronics', description: 'E-ink reader with 6" glare-free display, adjustable warm light, and weeks of battery life.', price: 139.99, stock: 18, rating: 4, reviews: 67, image: 'https://images.unsplash.com/photo-1590658268037-6bf12f032f55?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Cycling Gloves', category: 'Wearables', description: 'Padded cycling gloves with gel cushioning, touchscreen fingertips, and breathable mesh.', price: 24.99, stock: 64, rating: 3, reviews: 39, image: 'https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Book Stand', category: 'Office', description: 'Adjustable book stand for desk use with page holders, non-slip feet, and foldable design.', price: 27.99, stock: 73, rating: 4, reviews: 83, image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Toiletry Bag', category: 'Travel', description: 'Hanging toiletry bag with multiple compartments, waterproof lining, and TSA-compliant design.', price: 36.99, stock: 92, rating: 4, reviews: 117, image: 'https://images.unsplash.com/photo-1548133464-29d1a5ef5f5c?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Gaming Desk', category: 'Gaming', description: 'Motorized standing gaming desk with carbon fiber texture, cable tray, and RGB edge lighting.', price: 499.99, stock: 5, rating: 5, reviews: 48, image: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=800&q=80', featured: 1, badge: 'Sale' },
  { name: 'ArizonaX Laptop Sleeve', category: 'Accessories', description: 'Felt laptop sleeve with wool blend, padded interior, and slim profile for 13-16" laptops.', price: 39.99, stock: 115, rating: 4, reviews: 141, image: 'https://images.unsplash.com/photo-1607083206968-0f4e81b7d3cf?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Power Bank', category: 'Electronics', description: '20000mAh power bank with dual USB-C, fast charging, and digital battery display.', price: 59.99, stock: 37, rating: 4, reviews: 189, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
  { name: 'ArizonaX Wrist Brace', category: 'Wearables', description: 'Ergonomic wrist brace with adjustable compression, breathable fabric, and splint support.', price: 19.99, stock: 130, rating: 4, reviews: 72, image: 'https://images.unsplash.com/photo-1575311373937-040b8e3fd6ce?auto=format&fit=crop&w=800&q=80', featured: 0, badge: '' },
].map((p) => {
  const imgs = generateProductImages(p.name);
  return {
    ...p,
    image: imgs[0],
    images: imgs,
  };
});

const initDatabase = async () => {
  await exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      category TEXT,
      price REAL NOT NULL DEFAULT 0,
      image TEXT,
      stock INTEGER NOT NULL DEFAULT 0,
      rating INTEGER DEFAULT 0,
      reviews INTEGER DEFAULT 0,
      featured INTEGER DEFAULT 0,
      badge TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE(user_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      address TEXT,
      city TEXT,
      phone TEXT,
      total_amount REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'Pending',
      shipping_address TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER,
      name TEXT NOT NULL,
      image TEXT,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      order_id INTEGER NOT NULL,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      comment TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
      UNIQUE(user_id, product_id, order_id)
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      comment TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
    );
  `);

  const info = await all("PRAGMA table_info('products')");
  const cols = info.map((c) => c.name);
  if (!cols.includes('rating')) await run('ALTER TABLE products ADD COLUMN rating INTEGER DEFAULT 0');
  if (!cols.includes('reviews')) await run('ALTER TABLE products ADD COLUMN reviews INTEGER DEFAULT 0');
  if (!cols.includes('badge')) await run('ALTER TABLE products ADD COLUMN badge TEXT DEFAULT ""');
  if (!cols.includes('featured')) await run('ALTER TABLE products ADD COLUMN featured INTEGER DEFAULT 0');
  if (!cols.includes('images')) {
    await run('ALTER TABLE products ADD COLUMN images TEXT DEFAULT "[]"');
  }

  const orderInfo = await all("PRAGMA table_info('orders')");
  const orderCols = orderInfo.map((c) => c.name);
  if (!orderCols.includes('address')) await run('ALTER TABLE orders ADD COLUMN address TEXT');
  if (!orderCols.includes('city')) await run('ALTER TABLE orders ADD COLUMN city TEXT');
  if (!orderCols.includes('phone')) await run('ALTER TABLE orders ADD COLUMN phone TEXT');

  const userInfo = await all("PRAGMA table_info('users')");
  const userCols = userInfo.map((c) => c.name);
  if (!userCols.includes('phone')) await run('ALTER TABLE users ADD COLUMN phone TEXT DEFAULT ""');
  if (!userCols.includes('address')) await run('ALTER TABLE users ADD COLUMN address TEXT DEFAULT ""');
  if (!userCols.includes('city')) await run('ALTER TABLE users ADD COLUMN city TEXT DEFAULT ""');

  const existingProducts = await get('SELECT COUNT(*) AS count FROM products');
  if (!existingProducts || existingProducts.count === 0) {
    for (const item of sampleProducts) {
      await run(
        'INSERT INTO products (name, description, category, price, image, stock, rating, reviews, featured, badge, images) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [item.name, item.description, item.category, item.price, item.image, item.stock, item.rating || 0, item.reviews || 0, item.featured || 0, item.badge || '', JSON.stringify(item.images || [item.image])]
      );
    }
    console.log(`Seeded ${sampleProducts.length} products`);
  } else {
    const allProducts = await all('SELECT id, name FROM products');
    for (const row of allProducts) {
      const freshImages = generateProductImages(row.name);
      await run('UPDATE products SET image = ?, images = ? WHERE id = ?', [freshImages[0], JSON.stringify(freshImages), row.id]);
    }
    console.log(`Regenerated images for ${allProducts.length} products`);
  }
};

module.exports = { db, run, get, all, initDatabase, dbPath, sampleProducts, generateProductImages, slugify };
