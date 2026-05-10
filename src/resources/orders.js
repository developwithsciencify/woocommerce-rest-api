'use strict';

function registerOrderMethods(Client) {
  Client.prototype.getOrders = function getOrders(params = {}) {
    return this.get('orders', { params });
  };

  Client.prototype.getOrder = function getOrder(id) {
    assertRequired(id, 'id');
    return this.get(`orders/${encodeURIComponent(id)}`);
  };

  Client.prototype.createOrder = function createOrder(data) {
    return this.post('orders', data);
  };

  Client.prototype.updateOrder = function updateOrder(id, data) {
    assertRequired(id, 'id');
    return this.put(`orders/${encodeURIComponent(id)}`, data);
  };

  Client.prototype.deleteOrder = function deleteOrder(id, params = {}) {
    assertRequired(id, 'id');
    return this.delete(`orders/${encodeURIComponent(id)}`, { params });
  };
}

function assertRequired(value, name) {
  if (value === undefined || value === null || value === '') {
    throw new Error(`${name} is required`);
  }
}

module.exports = {
  registerOrderMethods,
};
