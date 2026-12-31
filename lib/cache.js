/**
 * @import {ParsedModule} from './types/content';
 * @import {Path} from './types/path';
 */
const path = require('node:path');
const FS = require('./fs-wrapper');
const AstSerializer = require('./ast-serializer');
const AppState = require('./state');

/**
 * Get a parsed module from the file system cache, or parse it and cache the result.
 *
 * @param {Path} folder
 * @param {string} key
 * @param {() => Promise<ParsedModule | null>} fn
 * @returns {Promise<ParsedModule | null>}
 */
async function getOrComputeParsedModule(folder, key, fn) {
  const filepath = parsedModulePath(folder, key);

  const cachedResult = await readParsedModule(filepath).catch(() => null);
  if (cachedResult) {
    return cachedResult;
  }

  const result = await fn();
  if (result !== null) {
    void cacheParsedModule(folder, key, result);
  }

  return result;
}

/**
 * @param {Path} folder
 * @param {string} key
 * @returns {Path}
 */
function parsedModulePath(folder, key) {
  return path.join(folder, `${key}.txt`);
}

/**
 * The first line contains what is needed to know about the module before analyzing it.
 * The rest of the file is the AST. All of it is part of Latin-1 (see `ast-serializer.js`).
 *
 * @param {Path} filepath
 * @returns {Promise<ParsedModule | null>}
 */
async function readParsedModule(filepath) {
  const content = await FS.readFile(filepath, {encoding: 'latin1'});
  const endOfHeader = content.indexOf('\n');
  const {moduleName, importedModules, astLength} =
    /** @type {{moduleName: string[], importedModules: string[][], astLength: number}} */ (
      JSON.parse(content.slice(0, endOfHeader))
    );
  const ast = content.slice(endOfHeader + 1);
  if (ast.length !== astLength) {
    // The file was not entirely written.
    return null;
  }

  return {moduleName, importedModules, ast};
}

/**
 * @param {Path} folder
 * @param {string} key
 * @param {ParsedModule} parsedModule
 * @returns {Promise<void>}
 */
async function cacheParsedModule(
  folder,
  key,
  {moduleName, importedModules, ast}
) {
  const header = AstSerializer.toLatin1(
    JSON.stringify({moduleName, importedModules, astLength: ast.length})
  );
  await cacheFile(parsedModulePath(folder, key), `${header}\n${ast}`);
}

/**
 * Set of folders that we already ensured exist.
 *
 * @type {Set<string>}
 */
const ensuredFolders = new Set();

/**
 * Cache a file on the filesystem.
 *
 * @param {string} filepath
 * @param {string} content - Only contains characters from Latin-1
 * @returns {Promise<void>}
 */
async function cacheFile(filepath, content) {
  const folder = path.dirname(filepath);
  if (!ensuredFolders.has(folder)) {
    await FS.mkdirp(folder);
    ensuredFolders.add(folder);
  }

  AppState.writingToFileSystemCacheStarted(filepath);
  await FS.writeFile(filepath, content, 'latin1').finally(() =>
    AppState.writingToFileSystemCacheFinished(filepath)
  );
}

module.exports = {
  cacheParsedModule,
  getOrComputeParsedModule
};
