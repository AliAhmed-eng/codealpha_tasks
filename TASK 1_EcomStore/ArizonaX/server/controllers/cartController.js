const { get, all, run } = require('../config/database');

const calculateTotal = (items) => {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
};

const getCartForUser = async (userId) => {
  const items = await all(
    `SELECT ci.product_id AS productId, ci.quantity, p.name, p.image, p.price, p.stock
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = ?`,
    [userId]
  );

  const totalPrice = calculateTotal(items);
  return { items, totalPrice };
};

const getCart = async (req, res) => {
  const cart = await getCartForUser(req.user.id);
  res.json(cart);
};

const addToCart = async (req, res, next) => {
  const { productId, quantity } = req.body;
  const product = await get('SELECT * FROM products WHERE id = ?', [productId]);
  if (!product) {
    res.status(404);
    return next(new Error('Product not found'));
  }

  const existingItem = await get('SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?', [req.user.id, productId]);
  const requestedQuantity = Math.max(1, quantity || 1);
  const newQuantity = existingItem
    ? Math.min(existingItem.quantity + requestedQuantity, product.stock)
    : Math.min(requestedQuantity, product.stock);

  if (existingItem) {
    await run('UPDATE cart_items SET quantity = ? WHERE id = ?', [newQuantity, existingItem.id]);
  } else {
    await run('INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)', [req.user.id, productId, newQuantity]);
  }

  const cart = await getCartForUser(req.user.id);
  res.status(201).json(cart);
};

const updateCartItem = async (req, res, next) => {
  const { productId, quantity } = req.body;
  const item = await get('SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?', [req.user.id, productId]);
  if (!item) {
    res.status(404);
    return next(new Error('Cart item not found'));
  }

  const requestedQuantity = Math.max(1, quantity);
  await run('UPDATE cart_items SET quantity = ? WHERE id = ?', [requestedQuantity, item.id]);

  const cart = await getCartForUser(req.user.id);
  res.json(cart);
};

const removeCartItem = async (req, res, next) => {
  const { productId } = req.params;
  const item = await get('SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?', [req.user.id, productId]);
  if (!item) {
    res.status(404);
    return next(new Error('Cart item not found'));
  }

  await run('DELETE FROM cart_items WHERE id = ?', [item.id]);
  const cart = await getCartForUser(req.user.id);
  res.json(cart);
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem };
