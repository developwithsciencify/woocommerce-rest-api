'use strict';

function registerCustomerMethods(Client) {
  Client.prototype.getCustomers = function getCustomers(params = {}) {
    return this.get('customers', { params });
  };

  Client.prototype.getCustomer = function getCustomer(id) {
    assertRequired(id, 'id');
    return this.get(`customers/${encodeURIComponent(id)}`);
  };

  Client.prototype.createCustomer = function createCustomer(data) {
    return this.post('customers', data);
  };

  Client.prototype.updateCustomer = function updateCustomer(id, data) {
    assertRequired(id, 'id');
    return this.put(`customers/${encodeURIComponent(id)}`, data);
  };
}

function assertRequired(value, name) {
  if (value === undefined || value === null || value === '') {
    throw new Error(`${name} is required`);
  }
}

module.exports = {
  registerCustomerMethods,
};
