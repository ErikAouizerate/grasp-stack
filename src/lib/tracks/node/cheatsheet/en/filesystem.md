# Filesystem

`node:fs` serves the callback form, `node:fs/promises` the promise form: same
contract, two styles, and one module does not mix them. A relative path resolves
against `process.cwd()`, and nothing gets created on the way: a missing folder
is an error, not an implicit creation.

## Two APIs, one set of options

| | `node:fs` | `node:fs/promises` |
|---|---|---|
| read | `readFile(path, 'utf8', cb)` | `await readFile(path, 'utf8')` |
| error | `cb(error)` | rejected promise |
| constants | `constants.COPYFILE_EXCL` | the same, re-exported |

With no callback, `readFile(path, 'utf8')` in `node:fs` throws
`ERR_INVALID_ARG_TYPE`: `'utf8'` lands where the callback is expected.

## Reading

`readFile(path)` returns a `Buffer`, `readFile(path, 'utf8')` a string — only a
string compares to text. No encoding, no decoding: the BOM of a UTF-8 file
reaches the string and `JSON.parse` trips on it.

```js
const text = await readFile(path, 'utf8');
const config = JSON.parse(text.replace(/^\uFEFF/, ''));
```

A folder is not a file: `readFile(dir)` throws `EISDIR`, where listing takes
`readdir`.

## Writing

| Call | Effect on an existing file |
|---|---|
| `writeFile` | truncates then writes |
| `appendFile` | adds at the end |
| `writeFile(p, data, { flag: 'wx' })` | fails with `EEXIST` |
| `open(p, 'w')` | truncates on open, before the first write |

`writeFile` does not create parent folders: a path whose folder is missing
throws `ENOENT`. `mkdir(dir, { recursive: true })` creates the chain, says
nothing about a folder already there and returns `undefined` when it created
nothing; without `recursive`, it is `EEXIST`.

## Listing and describing

| Call | Returns |
|---|---|
| `readdir(dir)` | names, without the folder in front |
| `readdir(dir, { withFileTypes: true })` | `Dirent`s, with `isDirectory()` |
| `readdir(dir, { recursive: true })` | relative paths, subfolders included |
| `stat(path)` | the metadata, symbolic link followed |
| `lstat(path)` | the metadata of the link itself |

`stat().size` counts bytes: `é` written as UTF-8 weighs 2 bytes, where
`'é'.length` is 1.

## Deleting and replacing

```js
await rm(dir, { recursive: true, force: true });   // idempotent
```

`rm` on a folder without `recursive` throws `ERR_FS_EISDIR`, `unlink` on the
same folder throws `EISDIR`. `copyFile(src, dst)` overwrites the destination
silently, `constants.COPYFILE_EXCL` refuses it with `EEXIST`.

To rewrite a file others read, write next to it then rename:

```js
await writeFile(`${path}.tmp`, data);
await rename(`${path}.tmp`, path);
```

`rename` swaps the name in one atomic operation within the same filesystem: a
reader sees the old content or the new one, never a truncated file. A temporary
file on another disk, on the other hand, fails with `EXDEV`.

## A working folder

```js
const dir = await mkdtemp(join(tmpdir(), 'node-fs-'));
try {
  // write, read, list
} finally {
  await rm(dir, { recursive: true, force: true });
}
```

## The codes that say what happened

| Code | Meaning |
|---|---|
| `ENOENT` | the path does not exist |
| `EEXIST` | already there, and it should not have been |
| `EISDIR` | a folder where a file was expected |
| `ENOTDIR` | a file where a folder was expected |
| `EACCES` | permission denied |
