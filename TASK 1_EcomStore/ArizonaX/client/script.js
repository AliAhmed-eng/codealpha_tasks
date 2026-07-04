const state = {
  token: localStorage.getItem('arizonaxToken'),
  user: null,
  products: [],
  cart: { items: [], totalPrice: 0 },
  orders: [],
  search: '',
  category: 'All',
};

const elements = {
  productGrid: document.getElementById('productGrid'),
  categorySelect: document.getElementById('categorySelect'),
  searchInput: document.getElementById('searchInput'),
  cartButton: document.getElementById('cartButton'),
  cartDrawer: document.getElementById('cartDrawer'),
  closeCartButton: document.getElementById('closeCartButton'),
  cartItems: document.getElementById('cartItems'),
  cartCount: document.getElementById('cartCount'),
  cartTotal: document.getElementById('cartTotal'),
  checkoutButton: document.getElementById('checkoutButton'),
  authButton: document.getElementById('authButton'),
  authModal: document.getElementById('authModal'),
  closeAuthButton: document.getElementById('closeAuthButton'),
  loginForm: document.getElementById('loginForm'),
  registerForm: document.getElementById('registerForm'),
  authTabs: document.querySelectorAll('.tab-button'),
  orderHistory: document.getElementById('orderHistory'),
  ordersList: document.getElementById('ordersList'),
  hideOrdersButton: document.getElementById('hideOrdersButton'),
  shopNowButton: document.getElementById('shopNowButton'),
  viewOrdersButton: document.getElementById('viewOrdersButton'),
  messageToast: document.getElementById('messageToast'),
};

const apiRequest = async (endpoint, options = {}) => {
  const url = `/api/${endpoint}`;
  const headers = { 'Content-Type': 'application/json' };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  if (options.body) options.body = JSON.stringify(options.body);

  const response = await fetch(url, { headers, ...options });
  const contentType = response.headers.get('content-type') || '';

  console.groupCollapsed(`[API] ${options.method || 'GET'} ${url} -> ${response.status}`);
  console.log('URL:', url);
  console.log('Status:', response.status);
  console.log('Content-Type:', contentType);

  const text = await response.text();
  let data;
  if (contentType.includes('application/json') || contentType.includes('json')) {
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      console.error('[API] JSON parse failed for', url, parseError, text);
      throw new Error(`Invalid JSON response from ${url}`);
    }
  } else {
    console.warn('[API] Expected JSON but got:', contentType, 'for', url);
    console.log(text);
    throw new Error(`Non-JSON response from ${url}: ${contentType}`);
  }

  console.log('Response body:', data);
  console.groupEnd();

  if (!response.ok) throw new Error(data.message || `Request failed ${response.status}`);
  return data;
};

const showMessage = (message) => {
  elements.messageToast.textContent = message;
  elements.messageToast.classList.remove('hidden');
  setTimeout(() => elements.messageToast.classList.add('hidden'), 2800);
};

const updateAuthDisplay = () => {
  elements.authButton.textContent = state.user ? `Hi, ${state.user.name}` : 'Login / Register';
};

const fetchProfile = async () => {
  try {
    const user = await apiRequest('auth/profile');
    state.user = user;
  } catch (error) {
    state.token = null;
    localStorage.removeItem('arizonaxToken');
  }
  updateAuthDisplay();
};

const loadProducts = async () => {
  try {
    const searchQuery = state.search ? `search=${encodeURIComponent(state.search)}` : '';
    const categoryQuery = state.category && state.category !== 'All' ? `category=${encodeURIComponent(state.category)}` : '';
    const query = [searchQuery, categoryQuery].filter(Boolean).join('&');
    state.products = await apiRequest(`products${query ? `?${query}` : ''}`);
    renderProducts();
  } catch (error) {
    showMessage(error.message);
  }
};

const loadCart = async () => {
  if (!state.token) return;
  try {
    state.cart = await apiRequest('cart');
    renderCart();
  } catch (error) {
    state.cart = { items: [], totalPrice: 0 };
  }
};

const loadOrders = async () => {
  if (!state.token) return;
  try {
    state.orders = await apiRequest('orders/history');
    renderOrders();
  } catch (error) {
    showMessage(error.message);
  }
};

const renderProducts = () => {
  elements.productGrid.innerHTML = state.products
    .map((product) => `
      <article class="product-card">
        <img src="${product.image}" alt="${product.name}" />
        <div>
          <div class="product-meta">
            <span>${product.category}</span>
            <span>${product.brand}</span>
          </div>
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <div class="product-meta">
            <span class="price">$${product.price.toFixed(2)}</span>
            <span>${product.countInStock} in stock</span>
          </div>
        </div>
        <button class="primary-button" data-product="${product._id}">Add to cart</button>
      </article>`)
    .join('');
};

const renderCart = () => {
  elements.cartCount.textContent = state.cart.items.length;
  elements.cartTotal.textContent = `$${state.cart.totalPrice.toFixed(2)}`;
  elements.cartItems.innerHTML = state.cart.items.length
    ? state.cart.items
        .map(
          (item) => `
      <div class="cart-item">
        <div class="cart-item-inner">
          <img src="${item.image}" alt="${item.name}" />
          <div class="cart-item-details">
            <strong>${item.name}</strong>
            <div class="product-meta">
              <span>$${item.price.toFixed(2)}</span>
              <span>× ${item.quantity}</span>
            </div>
            <div class="cart-actions">
              <button class="secondary-button" data-action="decrease" data-product="${item.product}">-</button>
              <button class="secondary-button" data-action="increase" data-product="${item.product}">+</button>
              <button class="secondary-button" data-action="remove" data-product="${item.product}">Remove</button>
            </div>
          </div>
        </div>
      </div>`,
        )
        .join('')
    : '<p>Your cart is empty. Add something great.</p>';
};

const renderOrders = () => {
  elements.ordersList.innerHTML = state.orders.length
    ? state.orders
        .map(
          (order) => `
      <article class="order-card">
        <strong>Order ${order._id.slice(-6)}</strong>
        <p>${new Date(order.createdAt).toLocaleDateString()}</p>
        <p>Status: ${order.status}</p>
        <p>Total: $${order.totalPrice.toFixed(2)}</p>
        <div>
          ${order.orderItems
            .map(
              (item) => `<p>${item.quantity}× ${item.name} — $${item.price.toFixed(2)}</p>`,
            )
            .join('')}
        </div>
      </article>`,
        )
        .join('')
    : '<p>No orders yet. Place your first order from the cart.</p>';
};

const openCart = () => {
  elements.cartDrawer.classList.remove('hidden');
};

const closeCart = () => {
  elements.cartDrawer.classList.add('hidden');
};

const openAuth = () => {
  elements.authModal.classList.remove('hidden');
};

const closeAuth = () => {
  elements.authModal.classList.add('hidden');
};

const openOrders = async () => {
  if (!state.token) {
    openAuth();
    return;
  }
  await loadOrders();
  elements.orderHistory.classList.remove('hidden');
};

const closeOrders = () => {
  elements.orderHistory.classList.add('hidden');
};

const setActiveTab = (tab) => {
  elements.authTabs.forEach((button) => {
    button.classList.toggle('active', button.dataset.tab === tab);
  });
  document.getElementById('loginForm').classList.toggle('active', tab === 'login');
  document.getElementById('registerForm').classList.toggle('active', tab === 'register');
};

const loginUser = async (event) => {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  try {
    const data = await apiRequest('auth/login', { method: 'POST', body: { email, password } });
    state.token = data.token;
    localStorage.setItem('arizonaxToken', data.token);
    state.user = data;
    updateAuthDisplay();
    closeAuth();
    await loadCart();
    showMessage('Welcome back!');
  } catch (error) {
    showMessage(error.message);
  }
};

const registerUser = async (event) => {
  event.preventDefault();
  const name = document.getElementById('registerName').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  try {
    const data = await apiRequest('auth/register', { method: 'POST', body: { name, email, password } });
    state.token = data.token;
    localStorage.setItem('arizonaxToken', data.token);
    state.user = data;
    updateAuthDisplay();
    closeAuth();
    await loadCart();
    showMessage('Account created successfully!');
  } catch (error) {
    showMessage(error.message);
  }
};

const addProductToCart = async (productId) => {
  if (!state.token) {
    openAuth();
    return;
  }
  try {
    await apiRequest('cart/add', { method: 'POST', body: { productId, quantity: 1 } });
    await loadCart();
    showMessage('Product added to cart');
  } catch (error) {
    showMessage(error.message);
  }
};

const updateCartItem = async (productId, quantity) => {
  try {
    await apiRequest('cart/update', { method: 'PATCH', body: { productId, quantity } });
    await loadCart();
  } catch (error) {
    showMessage(error.message);
  }
};

const removeCartItem = async (productId) => {
  try {
    await apiRequest(`cart/remove/${productId}`, { method: 'DELETE' });
    await loadCart();
  } catch (error) {
    showMessage(error.message);
  }
};

const placeOrder = async () => {
  if (!state.token) {
    openAuth();
    return;
  }
  try {
    await apiRequest('orders/place', { method: 'POST', body: { shippingAddress: 'Delivered to your doorstep' } });
    await loadCart();
    await loadOrders();
    showMessage('Order placed successfully');
  } catch (error) {
    showMessage(error.message);
  }
};

const wireEvents = () => {
  elements.authButton.addEventListener('click', openAuth);
  elements.cartButton.addEventListener('click', openCart);
  elements.closeCartButton.addEventListener('click', closeCart);
  elements.closeAuthButton.addEventListener('click', closeAuth);
  elements.hideOrdersButton.addEventListener('click', closeOrders);
  elements.shopNowButton.addEventListener('click', () => document.getElementById('products').scrollIntoView({ behavior: 'smooth' }));
  elements.viewOrdersButton.addEventListener('click', openOrders);
  elements.searchInput.addEventListener('input', (event) => {
    state.search = event.target.value;
    loadProducts();
  });
  elements.categorySelect.addEventListener('change', (event) => {
    state.category = event.target.value;
    loadProducts();
  });

  elements.productGrid.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const productId = button.dataset.product;
    if (productId) addProductToCart(productId);
  });

  elements.cartItems.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const action = button.dataset.action;
    const productId = button.dataset.product;
    if (!action || !productId) return;
    const item = state.cart.items.find((item) => item.product === productId);
    if (!item) return;
    if (action === 'increase') updateCartItem(productId, item.quantity + 1);
    if (action === 'decrease') updateCartItem(productId, Math.max(1, item.quantity - 1));
    if (action === 'remove') removeCartItem(productId);
  });

  elements.checkoutButton.addEventListener('click', placeOrder);
  elements.loginForm.addEventListener('submit', loginUser);
  elements.registerForm.addEventListener('submit', registerUser);
  elements.authTabs.forEach((button) => {
    button.addEventListener('click', () => setActiveTab(button.dataset.tab));
  });
  document.addEventListener('click', (event) => {
    if (event.target === elements.authModal) closeAuth();
    if (event.target === elements.cartDrawer) closeCart();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeAuth();
      closeCart();
      closeOrders();
    }
  });
};

const init = async () => {
  wireEvents();
  setActiveTab('login');
  if (state.token) await fetchProfile();
  await loadProducts();
  await loadCart();
};

init();
