'use strict';

const { parseConfig } = require('./config');
const { createHttpClient, performRequest } = require('./http-client');
const { registerCatalogMethods } = require('./resources/catalog');
const { registerCustomerMethods } = require('./resources/customers');
const { registerOrderMethods } = require('./resources/orders');
const { registerSystemMethods } = require('./resources/system');

class WooCommerceRestApi {
  constructor(options = {}) {
    this.config = parseConfig(options);
    this.httpClient = createHttpClient(this.config);
  }

  request(method, endpoint, options = {}) {
    return performRequest(this.httpClient, this.config, method, endpoint, options);
  }

  get(endpoint, options = {}) {
    return this.request('GET', endpoint, options);
  }

  post(endpoint, data, options = {}) {
    return this.request('POST', endpoint, { ...options, data });
  }

  put(endpoint, data, options = {}) {
    return this.request('PUT', endpoint, { ...options, data });
  }

  delete(endpoint, options = {}) {
    return this.request('DELETE', endpoint, options);
  }

  async paginate(endpoint, params = {}, options = {}) {
    const maxPages = options.maxPages || Infinity;
    const pageParam = options.pageParam || 'page';
    const firstPage = Number(params[pageParam] || 1);
    let currentPage = firstPage;
    let pagesFetched = 0;
    const items = [];
    let lastResponse = null;

    while (pagesFetched < maxPages) {
      lastResponse = await this.get(endpoint, {
        params: {
          ...params,
          [pageParam]: currentPage,
        },
      });

      if (!Array.isArray(lastResponse.data)) {
        throw new Error('paginate() expects the endpoint to return an array');
      }

      items.push(...lastResponse.data);
      pagesFetched += 1;

      const totalPages = lastResponse.meta.pagination.totalPages;
      if (!totalPages || currentPage >= totalPages) {
        break;
      }

      currentPage += 1;
    }

    return {
      data: items,
      pagesFetched,
      meta: lastResponse ? lastResponse.meta : { pagination: { total: null, totalPages: null } },
    };
  }
}

registerCatalogMethods(WooCommerceRestApi);
registerOrderMethods(WooCommerceRestApi);
registerCustomerMethods(WooCommerceRestApi);
registerSystemMethods(WooCommerceRestApi);

module.exports = {
  WooCommerceRestApi,
};
