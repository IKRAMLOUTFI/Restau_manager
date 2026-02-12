const express = require('express');
const path = require('path');
const orders = require('./orders');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Security middleware - Check for malicious patterns
const securityCheck = (req, res, next) => {
  const body = JSON.stringify(req.body);
  const params = JSON.stringify(req.params);
  
  // Check for SQL injection patterns
  const sqlPatterns = /(\bDROP\b|\bINSERT\b|\bUPDATE\b|\bDELETE\b|\bSELECT\b.*--)/gi;
  
  // Check for script injection patterns
  const scriptPatterns = /(<script|javascript:|onerror=|onclick=)/gi;
  
  // Check for command injection patterns
  const commandPatterns = /([;&|`])/g;
  
  if (sqlPatterns.test(body) || sqlPatterns.test(params)) {
    return res.status(403).json({ 
      error: 'Security violation detected: Potential SQL injection',
      rejected: true,
      reason: 'sql_injection'
    });
  }
  
  if (scriptPatterns.test(body) || scriptPatterns.test(params)) {
    return res.status(403).json({ 
      error: 'Security violation detected: Potential script injection',
      rejected: true,
      reason: 'script_injection'
    });
  }
  
  if (commandPatterns.test(body) && req.method !== 'GET') {
    return res.status(403).json({ 
      error: 'Security violation detected: Potential command injection',
      rejected: true,
      reason: 'command_injection'
    });
  }
  
  next();
};

app.use(securityCheck);

// Routes
app.get('/api/orders', (req, res) => {
  res.json(orders.getOrders());
});

app.post('/api/orders', (req, res) => {
  const { customerName, items, totalPrice } = req.body;
  
  // Validation
  if (!customerName || !items || totalPrice === undefined) {
    return res.status(400).json({ 
      error: 'Missing required fields: customerName, items, totalPrice',
      rejected: true,
      reason: 'invalid_input'
    });
  }
  
  // Validate price is a positive number
  if (typeof totalPrice !== 'number' || totalPrice <= 0) {
    return res.status(400).json({ 
      error: 'Total price must be a positive number',
      rejected: true,
      reason: 'invalid_price'
    });
  }
  
  // Validate items is an array
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ 
      error: 'Items must be a non-empty array',
      rejected: true,
      reason: 'invalid_items'
    });
  }
  
  const order = orders.addOrder(customerName, items, totalPrice);
  res.status(201).json({ 
    success: true,
    order 
  });
});

app.put('/api/orders/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { customerName, items, totalPrice } = req.body;
  
  if (!customerName || !items || totalPrice === undefined) {
    return res.status(400).json({ 
      error: 'Missing required fields',
      rejected: true,
      reason: 'invalid_input'
    });
  }
  
  const order = orders.updateOrder(id, customerName, items, totalPrice);
  if (order) {
    res.json({ 
      success: true,
      order 
    });
  } else {
    res.status(404).json({ 
      error: 'Order not found',
      rejected: true,
      reason: 'not_found'
    });
  }
});

app.patch('/api/orders/:id/status', (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body;
  
  if (!status) {
    return res.status(400).json({ 
      error: 'Status is required',
      rejected: true,
      reason: 'invalid_input'
    });
  }
  
  const order = orders.updateOrderStatus(id, status);
  if (order) {
    res.json({ 
      success: true,
      order 
    });
  } else {
    res.status(404).json({ 
      error: 'Order not found or invalid status',
      rejected: true,
      reason: 'not_found_or_invalid_status'
    });
  }
});

app.delete('/api/orders/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (orders.deleteOrder(id)) {
    res.json({ 
      success: true,
      message: 'Order deleted successfully' 
    });
  } else {
    res.status(404).json({ 
      error: 'Order not found',
      rejected: true,
      reason: 'not_found'
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'restaurant-app' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Restaurant Order Management App running on port ${PORT}`);
});

module.exports = app;
