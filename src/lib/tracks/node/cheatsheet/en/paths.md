# Paths and URLs

A path and a URL are not manipulated with the same tools: `node:path` works on
strings in the host’s style, `URL` on normalised URLs. Neither touches the disk.

## `join` versus `resolve`

| Expression | Returns | Why |
|---|---|---|
| `path.join('/srv', '/app')` | `/srv/app` | `join` stitches, nothing is absolute |
| `path.resolve('/srv', '/app')` | `/app` | `resolve` restarts from the root |
| `path.join('/srv/app/', '/abs')` | `/srv/app/abs` | the segment is one more piece |
| `path.resolve('/srv/app/', '/abs')` | `/abs` | the absolute segment wipes what precedes |

`join` never looks at the working folder: it stitches segments together and
normalises the result. `resolve` always returns an absolute path, starting from
`process.cwd()` when no segment is absolute.

```js
path.resolve('/srv', '..');       // '/'
path.join();                      // '.'
path.resolve();                   // the current working folder, absolute
path.resolve('dist');             // '/srv/dist' when cwd is '/srv'
```

`join()` with no argument returns `'.'`, `resolve()` with no argument returns
`cwd`: the two do not swap in a `path.join(a, b)` where `b` may start with `/`.

## `posix` and `win32`

`path` follows the platform running the code: on Linux, `path.sep` is `/` and
`path.basename('C:\\srv\\app\\main.js')` returns the whole string.

| Call | Returns |
|---|---|
| `path.posix.join('a', 'b')` | `a/b` |
| `path.win32.join('a', 'b')` | `a\b` |
| `path.posix.basename('C:\\srv\\app\\main.js')` | the whole string |
| `path.win32.basename('C:\\srv\\app\\main.js')` | `main.js` |

A path coming from a config file, a log or another machine is handled with the
namespace of the machine that produced it, never with `path.sep`.

## Splitting

| Call | Returns |
|---|---|
| `path.dirname('main.js')` | `.` |
| `path.dirname('/srv/main.js')` | `/srv` |
| `path.basename('/srv/app/')` | `app` |
| `path.extname('/srv/a.tar.gz')` | `.gz` |
| `path.extname('/srv/.bashrc')` | `''` |

`dirname` returns `'.'` and not `''` for a bare name. `basename` swallows
trailing separators. `extname` only knows one dot: on `archive.tar.gz` it
returns `.gz` and `name` is `archive.tar`. `format(parse(p))` returns `p`.

## `relative`

`path.relative(base, target)` returns the path leading from `base` to `target`,
and `''` when both coincide — not `'.'`.

```js
path.relative('/srv/app', '/srv/lib/util.js');  // '../lib/util.js'
path.relative('/srv/app', '/srv/app');          // ''
path.join('', 'x');                             // 'x', the empty string vanishes
```

## The module folder

```js
import.meta.dirname;                    // '/srv/src', no trailing /
import.meta.filename;                   // '/srv/src/app.js'
new URL('.', import.meta.url).pathname; // '/srv/src/', a trailing /
process.cwd();                          // the launch folder
```

`import.meta.dirname` is the file’s folder, `process.cwd()` the folder the
command was run from: `node src/build.js` launched from `/srv` gives `cwd` as
`/srv` and `dirname` as `/srv/src`. A relative path handed to `fs` resolves
against `cwd`, so a script reading `./config.json` depends on where it was
started.

## File URLs

`pathToFileURL` and `fileURLToPath` are the only serious door between the two
worlds.

```js
import { pathToFileURL, fileURLToPath } from 'node:url';

pathToFileURL('/srv/a b.js').href;      // 'file:///srv/a%20b.js'
fileURLToPath('file:///srv/a%20b.js');  // '/srv/a b.js'
fileURLToPath('file:///C:/srv/app.js'); // '/C:/srv/app.js' on Linux
```

A URL encodes: keeping `url.pathname` leaves the `%20` inside what you thought
was a path, and on Linux a `file:` URL carrying a Windows drive returns a path
starting with `/C:`.

`new URL` resolves a link against a base, and a file base resolves from its own
folder.

```js
new URL('./x.js', 'file:///srv/app/main.js').href;  // 'file:///srv/app/x.js'
new URL('..', 'file:///srv/app/main.js').href;      // 'file:///srv/'
new URL('../lib/a.js', 'file:///srv/app/').href;    // 'file:///srv/lib/a.js'
new URL('./x.js', '/srv/app');                      // ERR_INVALID_URL
```

The base’s file name is already gone when `..` climbs. A base without a scheme
raises `ERR_INVALID_URL`, so `import.meta.dirname` — a path — cannot serve as a
base: `import.meta.url` is the one you want.

## Which family for what

- an `import()`, an `href`, a tag: `URL`, with `pathToFileURL` upstream;
- an `fs` API, a `spawn`, a config path: `path`, in `posix` or `win32` when the
  data comes from elsewhere;
- a file next to the module: `path.join(import.meta.dirname, 'x')`, never `cwd`.
