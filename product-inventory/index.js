const express = require('express');
const fs = require('fs');
const app = express();
const PORT = 3000;

app.use(express.json());

const PRODUCTS_FILE = './products.json';

function readProducts() {
  try {
    const data = fs.readFileSync(PRODUCTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') return []; // File not found
    throw err;
  }
}

function writeProducts(products) {
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2));
}

app.get('/products', (req, res) => {
  const products = readProducts();
  res.json(products);
});


app.get('/products/instock', (req, res) => {
  const products = readProducts();
  const inStockProducts = products.filter(p => p.inStock);
  res.json(inStockProducts);
});


app.post('/products', (req, res) => {
  const { name, price, inStock } = req.body;
  if (!name || price === undefined || inStock === undefined) {
    return res.status(400).json({ error: 'Invalid input' });
  }

  const products = readProducts();
  const newId = products.length ? products[products.length - 1].id + 1 : 1;
  const newProduct = { id: newId, name, price, inStock };
  products.push(newProduct);
  writeProducts(products);
  res.status(201).json(newProduct);
});


app.put('/products/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { name, price, inStock } = req.body;
  const products = readProducts();
  const index = products.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'Product not found' });

  if (name !== undefined) products[index].name = name;
  if (price !== undefined) products[index].price = price;
  if (inStock !== undefined) products[index].inStock = inStock;

  writeProducts(products);
  res.json(products[index]);
});


app.delete('/products/:id', (req, res) => {
  const id = parseInt(req.params.id);
  let products = readProducts();
  const index = products.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'Product not found' });

  products.splice(index, 1);
  writeProducts(products);
  res.json({ message: 'Product deleted successfully' });
});


app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
