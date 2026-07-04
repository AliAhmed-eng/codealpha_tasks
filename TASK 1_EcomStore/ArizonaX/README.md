# ArizonaX

ArizonaX is a full-stack e-commerce website built with:
- Frontend: HTML5, CSS3, JavaScript
- Backend: Node.js, Express.js
- Database: SQLite with better-sqlite3
- Authentication: JWT
- Password hashing: bcryptjs

## Project Structure

```
ArizonaX/
├── client/
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── database/
│   └── arizonax.db
├── server/
│   ├── config/database.js
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── sampleData.js
│   └── index.js
├── .gitignore
└── package.json
```

## Setup Instructions

1. Install dependencies:

```bash
npm install
```

2. Seed sample products into SQLite:

```bash
npm run seed
```

4. Start the development server:

```bash
npm run dev
```

5. Open the app in your browser:

```text
http://localhost:5000
```

## API Endpoints

- `POST /api/auth/register` — register a new user
- `POST /api/auth/login` — login and receive JWT
- `GET /api/auth/profile` — get current user profile
- `GET /api/products` — get all products with optional `search` and `category`
- `GET /api/products/:id` — get a single product
- `POST /api/products` — add a product (authenticated)
- `PUT /api/products/:id` — update a product (authenticated)
- `DELETE /api/products/:id` — delete a product (authenticated)
- `GET /api/cart` — get current user's cart (authenticated)
- `POST /api/cart/add` — add item to cart
- `PATCH /api/cart/update` — update item quantity
- `DELETE /api/cart/remove/:productId` — remove item from cart
- `POST /api/orders/place` — place an order (authenticated)
- `GET /api/orders/history` — get order history (authenticated)
