'use strict';

function registerCatalogMethods(Client) {
  Client.prototype.getProducts = function getProducts(params = {}) {
    return this.get('products', { params });
  };

  Client.prototype.getProduct = function getProduct(id) {
    assertRequired(id, 'id');
    return this.get(`products/${encodeURIComponent(id)}`);
  };

  Client.prototype.createProduct = function createProduct(data) {
    return this.post('products', data);
  };

  Client.prototype.updateProduct = function updateProduct(id, data) {
    assertRequired(id, 'id');
    return this.put(`products/${encodeURIComponent(id)}`, data);
  };

  Client.prototype.deleteProduct = function deleteProduct(id, params = {}) {
    assertRequired(id, 'id');
    return this.delete(`products/${encodeURIComponent(id)}`, { params });
  };

  Client.prototype.getCategories = function getCategories(params = {}) {
    return this.get('products/categories', { params });
  };

  Client.prototype.getCoupons = function getCoupons(params = {}) {
    return this.get('coupons', { params });
  };

  Client.prototype.getCoupon = function getCoupon(id) {
    assertRequired(id, 'id');
    return this.get(`coupons/${encodeURIComponent(id)}`);
  };

  Client.prototype.createCoupon = function createCoupon(data) {
    return this.post('coupons', data);
  };

  Client.prototype.updateCoupon = function updateCoupon(id, data) {
    assertRequired(id, 'id');
    return this.put(`coupons/${encodeURIComponent(id)}`, data);
  };

  Client.prototype.deleteCoupon = function deleteCoupon(id, params = {}) {
    assertRequired(id, 'id');
    return this.delete(`coupons/${encodeURIComponent(id)}`, { params });
  };
}

function assertRequired(value, name) {
  if (value === undefined || value === null || value === '') {
    throw new Error(`${name} is required`);
  }
}

module.exports = {
  registerCatalogMethods,
};
