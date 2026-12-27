const path = require('node:path');
const FS = require('../lib/fs-wrapper');
const TestCli = require('./jest-helpers/cli');

const FIXTURE = path.join(__dirname, 'project-with-elm-json-and-elm-fixes');
const FILES = ['elm.json', 'src/Main.elm'];

test('Failing to apply fixes because elm-format is not found should not touch any file', async () => {
  // The fixes for this project change both `elm.json` (unused dependency) and
  // a `.elm` file (unused import). Fixing the latter requires `elm-format`.
  const projectPath = path.join(
    __dirname,
    'temporary',
    'project-with-elm-json-and-elm-fixes'
  );
  await FS.remove(projectPath);
  await FS.mkdirp(path.join(projectPath, 'src'));
  await FS.copyFiles(FIXTURE, projectPath, FILES);

  try {
    const output = await TestCli.runAndExpectError(
      [
        '--fix-all-without-prompt',
        '--elm-format-path=/this/path/does/not/exist/elm-format',
        `--config=${path.join(__dirname, 'project-with-errors', 'review')}`
      ],
      {cwd: projectPath}
    );
    expect(output).toContain('ELM-FORMAT NOT FOUND');

    const readFiles = async (/** @type {string} */ folder) =>
      await Promise.all(
        FILES.map(async (file) => ({
          file,
          content: await FS.readFile(path.join(folder, file))
        }))
      );

    expect(await readFiles(projectPath)).toEqual(await readFiles(FIXTURE));
  } finally {
    await FS.remove(projectPath);
  }
});
