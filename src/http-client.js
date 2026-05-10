'use strict';

const axios = require('axios');

const { applyAuthentication } = require('./auth');
const { buildWooCommerceError } = require('./errors');

function createHttpClient(config) {
  return axios.create({
    timeout: config.timeout,
    validateStatus: () => true,
    headers: {
      Accept: 'application/json',
      'User-Agent': config.userAgent,
      ...config.headers,
    },
  });
}

async function performRequest(client, config, method, endpoint, options = {}) {
  const url = buildEndpointUrl(config, endpoint, options.params);
  const headers = {
    ...options.headers,
  };

  applyAuthentication(config, method, url, headers);

  const requestDetails = {
    method: method.toUpperCase(),
    url: url.toString(),
  };

  try {
    const response = await client.request({
      url: url.toString(),
      method,
      data: options.data,
      headers,
      timeout: options.timeout,
      httpsAgent: url.protocol === 'https:' ? new (require('https').Agent)({ rejectUnauthorized: config.verifySsl }) : undefined,
    });

    if (response.status >= 400) {
      throw buildWooCommerceError(
        {
          response,
          message: `HTTP ${response.status}`,
        },
        requestDetails
      );
    }

    return {
      data: response.data === '' || response.data === undefined ? {} : response.data,
      statusCode: response.status,
      headers: response.headers,
      meta: buildMeta(response.headers),
    };
  } catch (error) {
    if (error.name === 'WooCommerceRestApiError') {
      throw error;
    }

    throw buildWooCommerceError(error, requestDetails);
  }
}

function buildEndpointUrl(config, endpoint, params = {}) {
  const normalizedEndpoint = String(endpoint || '').replace(/^\/+/, '');
  const url = new URL(`${config.url}/wp-json/${config.version}/${normalizedEndpoint}`);

  Object.entries(params || {}).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((entry) => {
        url.searchParams.append(key, stringifyQueryValue(entry));
      });
      return;
    }

    url.searchParams.set(key, stringifyQueryValue(value));
  });

  return url;
}

function buildMeta(headers = {}) {
  const total = headers['x-wp-total'] ? Number(headers['x-wp-total']) : null;
  const totalPages = headers['x-wp-totalpages'] ? Number(headers['x-wp-totalpages']) : null;

  return {
    pagination: {
      total,
      totalPages,
    },
  };
}

function stringifyQueryValue(value) {
  if (value instanceof Date) {
    return value.toISOString();
  }

  return String(value);
}

module.exports = {
  createHttpClient,
  performRequest,
};
