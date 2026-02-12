let orders = [];
let nextId = 1;

function getOrders() {
  return orders;
}

function addOrder(customerName, items, totalPrice) {
  const order = {
    id: nextId++,
    customerName,
    items,
    totalPrice,
    status: 'pending',
    createdAt: new Date()
  };
  orders.push(order);
  return order;
}

function deleteOrder(id) {
  const index = orders.findIndex(order => order.id === id);
  if (index !== -1) {
    orders.splice(index, 1);
    return true;
  }
  return false;
}

function updateOrderStatus(id, status) {
  const validStatuses = ['pending', 'processing', 'ready', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return null;
  }
  const order = orders.find(order => order.id === id);
  if (order) {
    order.status = status;
    return order;
  }
  return null;
}

function updateOrder(id, customerName, items, totalPrice) {
  const order = orders.find(order => order.id === id);
  if (order) {
    order.customerName = customerName;
    order.items = items;
    order.totalPrice = totalPrice;
    return order;
  }
  return null;
}

module.exports = {
  getOrders,
  addOrder,
  deleteOrder,
  updateOrderStatus,
  updateOrder
};
