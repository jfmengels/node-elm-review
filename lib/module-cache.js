/**
 * @import {Options} from './types/options';
 * @import {CacheRequest, ReviewApp} from './types/app';
 */
const AppState = require('./state');
const Hash = require('./hash');
const Cache = require('./cache');
const AstSerializer = require('./ast-serializer');

/**
 * @param {Options} options
 * @param {ReviewApp} app
 * @returns {void}
 */
function subscribe(options, app) {
  AppState.subscribe(app.ports.cacheFile, async (cacheRequest) =>
    // TODO(@jfmengels): Do this work in a thread.
    {
      await cacheFile(options, cacheRequest);
    }
  );
}

/**
 * @param {Options} options
 * @param {CacheRequest} cacheRequest
 * @returns {Promise<void>}
 */
async function cacheFile(options, {source, parsed}) {
  await Cache.cacheParsedModule(
    options.fileCachePath(),
    Hash.hash(source),
    AstSerializer.serialize(parsed)
  );
}

module.exports = {
  subscribe,
  cacheFile
};
