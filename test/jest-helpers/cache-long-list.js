/**
 * @file Caches the result of a rule containing a long Elm list, and prints the length of the list that was read back.
 *
 * This runs in its own process, because the worker that writes to the cache only stops when the process exits.
 */

/* eslint n/no-process-exit: "off", unicorn/no-process-exit: "off" -- The worker keeps the process alive. */
/* eslint unicorn/prefer-top-level-await: "off" -- This is a CommonJS file. */

const ResultCache = require('../../lib/result-cache');

const [folder, length] = process.argv.slice(2);

void (async () => {
  const options = /** @type {any} */ ({directoriesToAnalyze: []});

  /** @type {any} */
  let list = {$: 0};
  for (let i = 0; i < Number(length); i++) {
    list = {$: 1, a: i, b: list};
  }

  await ResultCache.load(options, [], [], folder);
  await globalThis.saveResultToCache(
    'Some.Rule',
    '1',
    /** @type {any} */ ({list})
  );

  await ResultCache.load(options, [], [], folder);
  const entry = /** @type {any} */ (
    globalThis.loadResultFromCache('Some.Rule', '1')
  );

  let count = 0;
  for (let xs = entry?.list; xs?.b; xs = xs.b) count++;
  console.log(count);
  process.exit(0);
})();
