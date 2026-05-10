'use strict';

const crypto = require('crypto');
const OAuth = require('oauth-1.0a');

function applyAuthentication(config, method, url, headers) {
  const strategy = resolveAuthStrategy(config, url);

  if (strategy === 'basic') {
    headers.Authorization = `Basic ${Buffer.from(
      `${config.consumerKey}:${config.consumerSecret}`
    ).toString('base64')}`;
    return;
  }

  if (strategy === 'query-string') {
    url.searchParams.set('consumer_key', config.consumerKey);
    url.searchParams.set('consumer_secret', config.consumerSecret);
    return;
  }

  const oauth = new OAuth({
    consumer: {
      key: config.consumerKey,
      secret: config.consumerSecret,
    },
    signature_method: 'HMAC-SHA256',
    hash_function(baseString, key) {
      return crypto.createHmac('sha256', key).update(baseString).digest('base64');
    },
  });

  const authHeader = oauth.toHeader(
    oauth.authorize({
      url: url.toString(),
      method: method.toUpperCase(),
    })
  );

  Object.assign(headers, authHeader);
}

function resolveAuthStrategy(config, url) {
  if (config.authStrategy !== 'auto') {
    return config.authStrategy;
  }

  return url.protocol === 'https:' ? 'basic' : 'oauth1';
}

module.exports = {
  applyAuthentication,
};
