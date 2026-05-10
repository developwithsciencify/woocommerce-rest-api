'use strict';

const { z } = require('zod');

const configSchema = z.object({
  url: z.string().trim().url(),
  consumerKey: z.string().trim().min(1, 'consumerKey is required'),
  consumerSecret: z.string().trim().min(1, 'consumerSecret is required'),
  version: z.string().trim().default('wc/v3'),
  verifySsl: z.boolean().optional().default(true),
  timeout: z.coerce.number().int().positive().default(10000),
  authStrategy: z.enum(['auto', 'basic', 'query-string', 'oauth1']).default('auto'),
  userAgent: z.string().trim().default('woocommerce-rest-api/1.1.0'),
  headers: z.record(z.string()).default({}),
});

function parseConfig(options = {}) {
  const parsed = configSchema.parse(options);

  return {
    ...parsed,
    url: parsed.url.replace(/\/$/, ''),
  };
}

module.exports = {
  parseConfig,
};
