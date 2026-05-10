'use strict';

const assert = require('assert');

const WooCommerceRestApi = require('./index');
const { WooCommerceRestApiError } = require('./index');

async function main() {
  const seenRequests = [];

  const api = new WooCommerceRestApi({
    url: 'http://store.internal',
    consumerKey: 'ck_test',
    consumerSecret: 'cs_test',
  });

  api.httpClient.request = async (config) => {
    seenRequests.push(config);

    if (config.url === 'http://store.internal/wp-json/wc/v3/products?per_page=2&page=1') {
      return {
        status: 200,
        data: [{ id: 1 }, { id: 2 }],
        headers: {
          'x-wp-total': '3',
          'x-wp-totalpages': '2',
        },
      };
    }

    if (config.url === 'http://store.internal/wp-json/wc/v3/products?per_page=2&page=2') {
      return {
        status: 200,
        data: [{ id: 3 }],
        headers: {
          'x-wp-total': '3',
          'x-wp-totalpages': '2',
        },
      };
    }

    if (config.url === 'http://store.internal/wp-json/wc/v3/orders/101' && config.method === 'PUT') {
      return {
        status: 200,
        data: { id: 101, status: 'completed' },
        headers: {},
      };
    }

    if (config.url === 'http://store.internal/wp-json/wc/v3/system_status') {
      return {
        status: 200,
        data: { environment: { version: '9.0.0' } },
        headers: {},
      };
    }

    if (config.url === 'http://store.internal/wp-json/wc/v3/products/9999') {
      return {
        status: 404,
        statusText: 'Not Found',
        data: { message: 'Product not found' },
        headers: {},
      };
    }

    return {
      status: 500,
      data: { message: `Unhandled route: ${config.method} ${config.url}` },
      headers: {},
    };
  };

  const products = await api.paginate('products', { per_page: 2 }, { maxPages: 2 });
  assert.strictEqual(products.data.length, 3);
  assert.strictEqual(products.meta.pagination.totalPages, 2);

  const order = await api.updateOrder(101, { status: 'completed' });
  assert.strictEqual(order.data.status, 'completed');

  const systemStatus = await api.getSystemStatus();
  assert.strictEqual(systemStatus.data.environment.version, '9.0.0');

  await assert.rejects(
    () => api.getProduct(9999),
    (error) => {
      assert.ok(error instanceof WooCommerceRestApiError);
      assert.strictEqual(error.statusCode, 404);
      assert.strictEqual(error.body.message, 'Product not found');
      return true;
    }
  );

  const oauthRequest = seenRequests.find((request) => request.url.includes('/products?per_page=2&page=1'));
  assert.ok(oauthRequest.headers.Authorization.startsWith('OAuth '));

  const queryStringClient = new WooCommerceRestApi({
    url: 'https://store.internal',
    consumerKey: 'ck_test',
    consumerSecret: 'cs_test',
    authStrategy: 'query-string',
  });

  queryStringClient.httpClient.request = async (config) => {
    seenRequests.push(config);

    return {
      status: 200,
      data: [{ id: 7, email: 'jane@example.com' }],
      headers: {},
    };
  };

  const customers = await queryStringClient.getCustomers();
  assert.strictEqual(customers.data[0].id, 7);

  const queryStringRequest = seenRequests.find((request) => request.url.includes('/customers?consumer_key=ck_test'));
  assert.ok(queryStringRequest);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
