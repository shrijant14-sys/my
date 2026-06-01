const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 5500;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const CATEGORIES_FILE = path.join(DATA_DIR, 'categories.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

const CATEGORY_LABELS = {
  copper: 'Copper Works',
  brass: 'Brass Ornaments',
  temple: 'Temple Works',
  panels: 'Decorative Panels',
  heritage: 'Heritage Artifacts'
};

function ensureProductsFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(PRODUCTS_FILE)) {
    fs.writeFileSync(PRODUCTS_FILE, '[]', 'utf8');
  }
  if (!fs.existsSync(CATEGORIES_FILE)) {
    fs.writeFileSync(CATEGORIES_FILE, '[]', 'utf8');
  }
}

function readCategories() {
  ensureProductsFile();
  try {
    const content = fs.readFileSync(CATEGORIES_FILE, 'utf8');
    const list = JSON.parse(content);
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function writeCategories(categories) {
  ensureProductsFile();
  fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(categories, null, 2), 'utf8');
}

function readProducts() {
  ensureProductsFile();
  const content = fs.readFileSync(PRODUCTS_FILE, 'utf8');
  const products = JSON.parse(content);
  return Array.isArray(products) ? products : [];
}

function writeProducts(products) {
  ensureProductsFile();
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2), 'utf8');
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      // Increase payload limit to allow base64-encoded images in JSON (approx 5MB)
      if (body.length > 5e6) {
        reject(new Error('Payload too large.'));
      }
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function normalizeText(value) {
  return String(value || '').trim();
}

function handleProductsApi(req, res) {
  const parsedUrl = new URL(req.url || '/api/products', `http://${req.headers.host || 'localhost'}`);
  const pathParts = parsedUrl.pathname.split('/').filter(Boolean);
  const productId = pathParts.length === 3 ? Number(pathParts[2]) : null;

  if (req.method === 'GET') {
    const products = readProducts();
    return sendJson(res, 200, { products });
  }

  if (req.method === 'POST') {
    return readRequestBody(req)
      .then((body) => {
        const payload = JSON.parse(body || '{}');
        const name = normalizeText(payload.name);
        const price = normalizeText(payload.price);
        const size = normalizeText(payload.size);
        const image = normalizeText(payload.image);
        const category = normalizeText(payload.category);

        if (!name || !price || !size || !image || !category) {
          return sendJson(res, 400, { error: 'Name, price, size, category, and image are required.' });
        }

        const products = readProducts();
        const product = {
          id: Date.now(),
          name,
          price,
          size,
          category,
          categoryLabel: CATEGORY_LABELS[category] || 'Admin Product',
          image,
          createdAt: new Date().toISOString()
        };
        products.unshift(product);
        writeProducts(products);
        return sendJson(res, 201, { product });
      })
      .catch((err) => {
        if (err && /Payload too large/.test(String(err))) {
          return sendJson(res, 413, { error: 'Payload too large.' });
        }
        return sendJson(res, 400, { error: 'Invalid JSON payload.' });
      });
  }

  if (req.method === 'DELETE' && productId) {
    const products = readProducts();
    const filteredProducts = products.filter((product) => Number(product.id) !== productId);

    if (filteredProducts.length === products.length) {
      return sendJson(res, 404, { error: 'Product not found.' });
    }

    writeProducts(filteredProducts);
    return sendJson(res, 200, { success: true });
  }

  res.writeHead(405, { Allow: 'GET, POST, DELETE' });
  res.end('Method Not Allowed');
}

function handleCategoriesApi(req, res) {
  const parsedUrl = new URL(req.url || '/api/categories', `http://${req.headers.host || 'localhost'}`);
  const pathParts = parsedUrl.pathname.split('/').filter(Boolean);
  const categoryId = pathParts.length === 3 ? pathParts[2] : null;

  if (req.method === 'GET') {
    const categories = readCategories();
    return sendJson(res, 200, { categories });
  }

  if (req.method === 'POST') {
    return readRequestBody(req)
      .then((body) => {
        const payload = JSON.parse(body || '{}');
        const name = normalizeText(payload.name);
        const key = String(payload.key || name).trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-');

        if (!name || !key) {
          return sendJson(res, 400, { error: 'Category name is required.' });
        }

        const categories = readCategories();
        // prevent duplicates by key
        if (categories.find((c) => c.key === key || c.name === name)) {
          return sendJson(res, 409, { error: 'Category already exists.' });
        }

        const category = { id: Date.now(), key, name };
        categories.unshift(category);
        writeCategories(categories);
        return sendJson(res, 201, { category });
      })
      .catch(() => sendJson(res, 400, { error: 'Invalid JSON payload.' }));
  }

  if (req.method === 'DELETE' && categoryId) {
    const categories = readCategories();
    const filtered = categories.filter((c) => String(c.id) !== String(categoryId));
    writeCategories(filtered);
    return sendJson(res, 200, { success: true });
  }

  res.writeHead(405, { Allow: 'GET, POST, DELETE' });
  res.end('Method Not Allowed');
}

function serveStatic(req, res) {
  let requestedPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (requestedPath === '/') {
    requestedPath = '/index.html';
  }

  const filePath = path.normalize(path.join(ROOT_DIR, requestedPath));
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  let finalPath = filePath;
  if (fs.existsSync(finalPath) && fs.statSync(finalPath).isDirectory()) {
    finalPath = path.join(finalPath, 'index.html');
  }

  fs.readFile(finalPath, (error, data) => {
    if (error) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const extension = path.extname(finalPath).toLowerCase();
    const contentType = MIME_TYPES[extension] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

ensureProductsFile();

const server = http.createServer((req, res) => {
  if ((req.url || '').startsWith('/api/products')) {
    handleProductsApi(req, res);
    return;
  }
  if ((req.url || '').startsWith('/api/categories')) {
    handleCategoriesApi(req, res);
    return;
  }
  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
