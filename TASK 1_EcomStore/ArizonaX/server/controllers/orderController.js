const { get, all, run } = require('../config/database');

const placeOrder = async (req, res, next) => {
  console.log('[ORDERS] place payload', JSON.stringify(req.body));
  console.log('[ORDERS] authenticated user:', req.user ? req.user.id : 'NO USER');

  const { address, city, phone, shippingAddress } = req.body;
  const resolvedAddress = address || shippingAddress || '';
  const resolvedCity = city || '';
  const resolvedPhone = phone || '';
  const clientItems = Array.isArray(req.body.items) ? req.body.items : [];
  console.log('[ORDERS] clientItems count:', clientItems.length);

  const cartItems = clientItems.length > 0
    ? clientItems.map((item) => {
        const pid = item.productId || item.id;
        console.log('[ORDERS] mapping item:', item.name, 'productId:', pid);
        return {
          productId: pid,
          quantity: item.quantity || 1,
          name: item.name,
          image: item.image,
          price: item.price,
        };
      })
    : await all(
      `SELECT ci.product_id AS productId, ci.quantity, p.name, p.image, p.price
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = ?`,
      [req.user.id]
    );

  if (!cartItems || cartItems.length === 0) {
    console.log('[ORDERS] Cart is empty for user', req.user.id);
    res.status(400);
    return next(new Error('Cart is empty'));
  }

  const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  console.log('[ORDERS] Creating order for user', req.user.id, 'total:', totalAmount);

  const orderResult = await run(
    'INSERT INTO orders (user_id, address, city, phone, total_amount, status, shipping_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [req.user.id, resolvedAddress, resolvedCity, resolvedPhone, totalAmount, 'Pending', shippingAddress || [resolvedAddress, resolvedCity, resolvedPhone].filter(Boolean).join(' | ') || 'Pickup at ArizonaX store']
  );
  const orderId = orderResult.lastID;
  console.log('[ORDERS] Created order id:', orderId);

  for (const item of cartItems) {
    console.log('[ORDERS] inserting order_item:', item.name, 'qty:', item.quantity, 'price:', item.price);
    await run(
      'INSERT INTO order_items (order_id, product_id, name, image, price, quantity) VALUES (?, ?, ?, ?, ?, ?)',
      [orderId, item.productId, item.name, item.image, item.price, item.quantity]
    );
  }

  if (clientItems.length === 0) {
    console.log('[ORDERS] Clearing cart for user', req.user.id);
    await run('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
  }

  const createdOrder = await get('SELECT * FROM orders WHERE id = ?', [orderId]);
  const orderItems = await all('SELECT id, product_id AS productId, name, image, price, quantity FROM order_items WHERE order_id = ?', [orderId]);

  console.log('[ORDERS] Order placed successfully:', orderId);
  res.status(201).json({ ...createdOrder, items: orderItems });
};

const getOrderHistory = async (req, res) => {
  const orders = await all('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
  const ordersWithItems = await Promise.all(
    orders.map(async (order) => {
      const items = await all(
        'SELECT id, product_id AS productId, name, image, price, quantity FROM order_items WHERE order_id = ?',
        [order.id]
      );
      return { ...order, items };
    })
  );
  res.json(ordersWithItems);
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      res.status(400);
      return next(new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`));
    }

    const order = await get('SELECT * FROM orders WHERE id = ?', [id]);
    if (!order) {
      res.status(404);
      return next(new Error('Order not found'));
    }

    await run('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    const updated = await get('SELECT * FROM orders WHERE id = ?', [id]);
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

module.exports = { placeOrder, getOrderHistory, updateOrderStatus };
