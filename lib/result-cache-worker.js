/**
 * @import {MessagePort} from 'node:worker_threads';
 */
const path = require('node:path');
const {parentPort} = require('node:worker_threads');
const fs = require('graceful-fs');

if (parentPort) {
  subscribe(parentPort);
}

/**
 * @param {MessagePort} parentPort
 * @returns {void}
 */
function subscribe(parentPort) {
  parentPort.on('message', ({filePath, json, cacheKey}) => {
    try {
      fs.mkdirSync(path.dirname(filePath), {recursive: true});
    } catch {}

    fs.writeFile(filePath, json, 'utf8', () => {
      parentPort?.postMessage(cacheKey);
    });
  });
}
