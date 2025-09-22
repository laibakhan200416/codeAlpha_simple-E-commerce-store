// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5000; // ✅ port 5000 rakha, frontend ke sath easy chalega

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Paths
const DATA_DIR = __dirname;
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

// Helpers
function readJSON(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// Serve frontend static files
if (fs.existsSync(FRONTEND_DIR)) {
  app.use(express.static(FRONTEND_DIR));
}

// --- APIs ---

// GET all products
app.get('/api/products', (req, res) => {
  const products = readJSON(PRODUCTS_FILE);
  res.json(products);
});

// GET single product
app.get('/api/products/:id', (req, res) => {
  const id = String(req.params.id);
  const products = readJSON(PRODUCTS_FILE);
  const product = products.find(p => String(p.id) === id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// POST order
app.post('/api/orders', (req, res) => {
  try {
    const { items, customer } = req.body || {};
    if (!items?.length) return res.status(400).json({ error: 'Order must contain items' });
    if (!customer?.name || !customer?.email) return res.status(400).json({ error: 'Customer name and email required' });

    const products = readJSON(PRODUCTS_FILE);
    let computedTotal = 0;

    const validatedItems = items.map(it => {
      const p = products.find(x => String(x.id) === String(it.id));
      if (!p) throw new Error('Invalid product in order');
      const qty = Number(it.qty) || 1;
      const line = Number(p.price) * qty;
      computedTotal += line;
      return { id: p.id, title: p.title, price: p.price, qty, line: Number(line.toFixed(2)) };
    });

    const orders = readJSON(ORDERS_FILE);
    const newOrder = {
      id: uuidv4(),
      items: validatedItems,
      customer: { name: customer.name, email: customer.email },
      total: Number(computedTotal.toFixed(2)),
      createdAt: new Date().toISOString(),
      status: 'received'
    };

    orders.push(newOrder);
    writeJSON(ORDERS_FILE, orders);

    res.json({ success: true, orderId: newOrder.id });
  } catch (err) {
    console.error('Order error:', err);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

// GET all orders (optional for admin/dev)
app.get('/api/orders', (req, res) => {
  const orders = readJSON(ORDERS_FILE);
  res.json(orders);
});

// Fallback: serve index.html
app.get('*', (req, res, next) => {
  const indexHtml = path.join(FRONTEND_DIR, 'index.html');
  if (fs.existsSync(indexHtml)) return res.sendFile(indexHtml);
  next();
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running: http://localhost:${PORT}`);
});
