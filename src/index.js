'use strict';

const { WooCommerceRestApi } = require('./client');
const { WooCommerceRestApiError } = require('./errors');

module.exports = WooCommerceRestApi;
module.exports.WooCommerceRestApi = WooCommerceRestApi;
module.exports.WooCommerceRestApiError = WooCommerceRestApiError;
