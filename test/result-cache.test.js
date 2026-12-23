const {execFile} = require('node:child_process');
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {promisify} = require('node:util');

const script = path.resolve(__dirname, 'jest-helpers/cache-long-list.js');

test('should cache results that contain very long lists', async () => {
  const folder = await fsp.mkdtemp(path.join(os.tmpdir(), 'elm-review-cache-'));

  try {
    const {stdout} = await promisify(execFile)(process.execPath, [
      script,
      folder,
      '100000'
    ]);
    expect(stdout.trim()).toBe('100000');
  } finally {
    await fsp.rm(folder, {recursive: true, force: true});
  }
});
