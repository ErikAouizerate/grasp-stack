# Process

One `node` invocation is one process, and `process` is the global object that
describes it: arguments, environment, folder, exit code. Nothing survives its
death.

## `argv`

```js
// node app.js --port 3000
process.argv;                         // [ '/usr/bin/node', '/srv/app.js', '--port', '3000' ]
process.argv[0] === process.execPath; // true
process.argv[1];                      // '/srv/app.js', resolved to absolute
process.argv.slice(2);                // [ '--port', '3000' ]
```

| Array | Holds |
|---|---|
| `process.argv` | the executable, the resolved script, then the program’s arguments |
| `process.execArgv` | the flags passed to `node` itself |

`node --max-old-space-size=100 app.js --port 3000` keeps Node’s flag in
`execArgv`: `argv` only holds the executable, the script and `--port 3000`.
`argv[1]` is the absolute path, never the string typed.

## `env`

An environment only carries text.

```js
process.env.PORT = 3000;
typeof process.env.PORT;       // 'string'
process.env.MODE = undefined;
process.env.MODE;              // 'undefined', the text
delete process.env.MODE;       // the only way to remove it
Number(process.env.PORT ?? 0); // the conversion is on you
```

Assigning `undefined` erases nothing: the value is converted to a string before
the write. A missing variable is `undefined` and `Number(undefined)` gives `NaN`,
not `0`: a default has to be set explicitly.

## `exitCode` versus `exit`

| Call | Effect |
|---|---|
| `process.exitCode = 1` | the code will be 1, the loop drains |
| `process.exit(1)` | immediate exit, code 1 |
| `process.exit()` | immediate exit, `exitCode` if set, otherwise 0 |

```js
process.exitCode = 1;
setTimeout(() => console.log('again'), 50);                 // runs, then exit 1
try { process.exit(0); } finally { console.log('never'); }  // nothing
```

`exit` leaves on the spot, without unwinding the stack: neither `finally` nor any
code after the call. It does not flush a piped `stdout` either, hence the
truncated output behind `| tee`. `exitCode` lets pending work finish and marks a
failure; `exit` is only for a deliberate stop. `process.exitCode = 'boom'` raises
`ERR_INVALID_ARG_TYPE`: a code is an integer.

## `cwd`

```js
process.cwd();         // the launch folder
import.meta.dirname;   // the file’s folder
process.chdir('/tmp'); // moves the whole process
```

`node src/build.js` launched from `/srv` gives `cwd` as `/srv` and `dirname` as
`/srv/src`. A relative path handed to `fs` resolves against `cwd`: reading
`./config.json` depends on where the command was started.

## Input and output

`process.stdin` is a byte stream: without `setEncoding`, iteration hands out
`Buffer`s.

```js
process.stdin.setEncoding('utf8');
let body = '';
for await (const chunk of process.stdin) body += chunk;
```

`process.stdout.write(text)` returns a boolean: `false` means the buffer is full
and you must wait for `drain` before writing more. `console.log` is nothing but a
`write` followed by a `\n`. `process.stdout.isTTY` is `undefined` in a pipe and
`true` in a terminal: that is what decides colours and progress bars.

## Signals

```js
process.on('SIGTERM', () => shutdown()); // clean stop requested by the system
process.on('SIGINT', () => {});         // Ctrl-C
process.kill(pid, 0);                   // probe: kills nothing, raises ESRCH if gone
process.kill(pid, 'SIGTERM');           // the real send
```

`SIGTERM` and `SIGINT` can be caught, `SIGKILL` and `SIGSTOP` cannot: the kernel
handles them and never hands control back to the process. On Linux,
`process.on('SIGKILL', fn)` even raises `uv_signal_start EINVAL` at registration.

## The rest of the picture

```js
process.platform; // 'linux', 'darwin', 'win32'
process.pid;      // an integer, unique while the process lives
process.version;  // 'v24.22.3' (the pinned apk)
```

`platform` describes Node’s platform, not marketing: Windows is `win32`, 64-bit
included. The exit code is read by the shell: a script that sets nothing exits
with `0` even when it failed.
