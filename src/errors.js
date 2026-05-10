'use strict';

class WooCommerceRestApiError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'WooCommerceRestApiError';
    this.statusCode = details.statusCode || null;
    this.statusText = details.statusText || null;
    this.headers = details.headers || {};
    this.body = details.body;
    this.request = details.request || null;
  }
}

function buildWooCommerceError(error, requestDetails) {
  if (error.response) {
    const { status, statusText, headers, data } = error.response;
    return new WooCommerceRestApiError(extractMessage(data, status), {
      statusCode: status,
      statusText,
      headers,
      body: data,
      request: requestDetails,
    });
  }

  return new WooCommerceRestApiError(error.message, {
    request: requestDetails,
  });
}

function extractMessage(body, statusCode) {
  if (body && typeof body === 'object') {
    return body.message || body.code || `HTTP ${statusCode}`;
  }

  if (typeof body === 'string' && body.trim()) {
    return body;
  }

  return `HTTP ${statusCode}`;
}

module.exports = {
  WooCommerceRestApiError,
  buildWooCommerceError,
};
