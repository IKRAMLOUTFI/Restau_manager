const orders = require('./orders');

describe('Restaurant Orders Management', () => {
  beforeEach(() => {
    orders.getOrders().splice(0);
  });

  describe('addOrder', () => {
    test('should add a new order', () => {
      const order = orders.addOrder('John Doe', ['Pizza', 'Coke'], 25.50);
      expect(order.customerName).toBe('John Doe');
      expect(order.items).toEqual(['Pizza', 'Coke']);
      expect(order.totalPrice).toBe(25.50);
      expect(order.status).toBe('pending');
    });

    test('should have unique IDs', () => {
      const order1 = orders.addOrder('Customer 1', ['Item1'], 10);
      const order2 = orders.addOrder('Customer 2', ['Item2'], 20);
      expect(order1.id).not.toBe(order2.id);
    });
  });

  describe('getOrders', () => {
    test('should return empty array initially', () => {
      expect(orders.getOrders()).toEqual([]);
    });

    test('should return all orders', () => {
      orders.addOrder('Customer 1', ['Burger'], 15);
      orders.addOrder('Customer 2', ['Pizza'], 20);
      expect(orders.getOrders().length).toBe(2);
    });
  });

  describe('updateOrderStatus', () => {
    test('should update order status', () => {
      const order = orders.addOrder('John', ['Item'], 10);
      const updated = orders.updateOrderStatus(order.id, 'processing');
      expect(updated.status).toBe('processing');
    });

    test('should reject invalid status', () => {
      const order = orders.addOrder('John', ['Item'], 10);
      const result = orders.updateOrderStatus(order.id, 'invalid_status');
      expect(result).toBeNull();
    });
  });

  describe('deleteOrder', () => {
    test('should delete an order', () => {
      const order = orders.addOrder('John', ['Item'], 10);
      const result = orders.deleteOrder(order.id);
      expect(result).toBe(true);
      expect(orders.getOrders().length).toBe(0);
    });

    test('should return false for non-existent order', () => {
      const result = orders.deleteOrder(999);
      expect(result).toBe(false);
    });
  });

  describe('updateOrder', () => {
    test('should update order details', () => {
      const order = orders.addOrder('John', ['Item1'], 10);
      const updated = orders.updateOrder(order.id, 'Jane', ['Item2'], 20);
      expect(updated.customerName).toBe('Jane');
      expect(updated.items).toEqual(['Item2']);
      expect(updated.totalPrice).toBe(20);
    });
  });
});
