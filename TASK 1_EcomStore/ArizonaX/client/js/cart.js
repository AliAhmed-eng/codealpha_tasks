const CART_KEY = 'cart';

const CartManager = {
  getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
    catch { return []; }
  },

  saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    this.updateBadge();
  },

  addItem(product) {
    const cart = this.getCart();
    const existing = cart.find(i => i.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image || (product.images && product.images[0]) || '',
        quantity: 1,
      });
    }
    this.saveCart(cart);
    return cart;
  },

  removeItem(productId) {
    const cart = this.getCart().filter(i => i.id !== productId);
    this.saveCart(cart);
    return cart;
  },

  updateQuantity(productId, qty) {
    const cart = this.getCart();
    const item = cart.find(i => i.id === productId);
    if (item) {
      item.quantity = Math.max(1, qty);
      this.saveCart(cart);
    }
    return cart;
  },

  clearCart() {
    localStorage.removeItem(CART_KEY);
    this.updateBadge();
  },

  getCount() {
    return this.getCart().reduce((s, i) => s + i.quantity, 0);
  },

  getTotal() {
    return this.getCart().reduce((s, i) => s + i.price * i.quantity, 0);
  },

  updateBadge() {
    const count = this.getCount();
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = count;
    });
  },
};

const ORDERS_KEY = 'arizonaxOrders';

const OrderManager = {
  getOrders() {
    try { return JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]'); }
    catch { return []; }
  },

  saveOrder({ items, total, billing }) {
    const orders = this.getOrders();
    const order = {
      orderId: Date.now(),
      date: new Date().toISOString(),
      items: items.map(i => ({ name: i.name, price: i.price, quantity: i.quantity, image: i.image })),
      total,
      billing: { name: billing.name, address: billing.address, phone: billing.phone },
    };
    orders.unshift(order);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    return order;
  },
};

document.addEventListener('DOMContentLoaded', () => CartManager.updateBadge());
