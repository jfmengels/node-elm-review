/**
 * @import {ParsedModule, UnserializedParsedModule} from './types/content';
 */

/**
 * Serialize the AST of a module.
 *
 * The AST stays a JSON string until the module needs to be analyzed, because that takes
 * a lot less memory than the corresponding objects, and it is faster to send to other threads.
 *
 * @param {UnserializedParsedModule} parsedModule
 * @returns {ParsedModule}
 */
function serialize({moduleName, importedModules, ast}) {
  return {
    moduleName,
    importedModules,
    ast: toLatin1(JSON.stringify(ast))
  };
}

/**
 * Escape the characters of a JSON string that are not part of Latin-1.
 *
 * JavaScript engines use 1 byte per character for the strings where all characters are part
 * of Latin-1, and 2 bytes per character for all others. A single "→" would double the size.
 *
 * @param {string} json
 * @returns {string}
 */
function toLatin1(json) {
  // eslint-disable-next-line no-control-regex -- We want all characters from Latin-1.
  const escaped = json.replace(/[^\u0000-\u00FF]/g, (character) => {
    // eslint-disable-next-line unicorn/prefer-code-point -- Surrogates need to be escaped separately.
    const code = character.charCodeAt(0).toString(16).padStart(4, '0');
    return `\\u${code}`;
  });

  // `escaped` can still be stored using 2 bytes per character. This makes sure it's not.
  return Buffer.from(escaped, 'latin1').toString('latin1');
}

module.exports = {
  serialize,
  toLatin1
};
