// This code implements the `-sMODULARIZE` settings by taking the generated
// JS program code (INNER_JS_CODE) and wrapping it in a factory function.

// When targeting node and ES6 we use `await import ..` in the generated code
// so the outer function needs to be marked as async.
async function createNSM(moduleArg = {}) {
  var Module = moduleArg;
// include: shell.js
// include: minimum_runtime_check.js
(function() {
  // "30.0.0" -> 300000
  function humanReadableVersionToPacked(str) {
    str = str.split('-')[0]; // Remove any trailing part from e.g. "12.53.3-alpha"
    let vers = str.split('.').slice(0, 3);
    while(vers.length < 3) vers.push('00');
    vers = vers.map((n, i, arr) => n.padStart(2, '0'));
    return vers.join('');
  }
  // 300000 -> "30.0.0"
  const packedVersionToHumanReadable = n => [n / 10_000 | 0, (n / 100 | 0) % 100, n % 100].join('.');

  const TARGET_NOT_SUPPORTED = 2147483647;

  // Note: We use a typeof check here instead of optional chaining using
  // globalThis because older browsers might not have globalThis defined.

  // We skip the node version checking when running on Bun/Deno since the node
  // version they report doesn't seem to be useful.
  if (typeof process !== 'undefined' && !process.versions?.bun && typeof Deno === "undefined") {
    const currentNodeVersion = process.versions?.node ? humanReadableVersionToPacked(process.versions.node) : TARGET_NOT_SUPPORTED;
    if (currentNodeVersion < TARGET_NOT_SUPPORTED) {
      throw new Error('not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)');
    }
    if (currentNodeVersion < 2147483647) {
      throw new Error(`This emscripten-generated code requires node v${ packedVersionToHumanReadable(2147483647) } (detected v${packedVersionToHumanReadable(currentNodeVersion)})`);
    }
  }

  const userAgent = typeof navigator !== 'undefined' && navigator.userAgent;
  if (!userAgent) {
    return;
  }

  const currentSafariVersion = userAgent.includes("Safari/") && !userAgent.includes("Chrome/") && userAgent.match(/Version\/(\d+\.?\d*\.?\d*)/) ? humanReadableVersionToPacked(userAgent.match(/Version\/(\d+\.?\d*\.?\d*)/)[1]) : TARGET_NOT_SUPPORTED;
  if (currentSafariVersion < 150400) {
    throw new Error(`This emscripten-generated code requires Safari v${ packedVersionToHumanReadable(150400) } (detected v${currentSafariVersion})`);
  }

  const currentFirefoxVersion = userAgent.match(/Firefox\/(\d+(?:\.\d+)?)/) ? parseFloat(userAgent.match(/Firefox\/(\d+(?:\.\d+)?)/)[1]) : TARGET_NOT_SUPPORTED;
  if (currentFirefoxVersion < 92) {
    throw new Error(`This emscripten-generated code requires Firefox v92 (detected v${currentFirefoxVersion})`);
  }

  const currentChromeVersion = userAgent.match(/Chrome\/(\d+(?:\.\d+)?)/) ? parseFloat(userAgent.match(/Chrome\/(\d+(?:\.\d+)?)/)[1]) : TARGET_NOT_SUPPORTED;
  if (currentChromeVersion < 93) {
    throw new Error(`This emscripten-generated code requires Chrome v93 (detected v${currentChromeVersion})`);
  }
})();

// end include: minimum_runtime_check.js
// The Module object: Our interface to the outside world. We import
// and export values on it. There are various ways Module can be used:
// 1. Not defined. We create it here
// 2. A function parameter, function(moduleArg) => Promise<Module>
// 3. pre-run appended it, var Module = {}; ..generated code..
// 4. External script tag defines var Module.
// We need to check if Module already exists (e.g. case 3 above).
// Substitution will be replaced with actual code on later stage of the build,
// this way Closure Compiler will not mangle it (e.g. case 4. above).
// Note that if you want to run closure, and also to use Module
// after the generated code, you will need to define   var Module = {};
// before the code. Then that object will be used in the code, and you
// can continue to use Module afterwards as well.

// Determine the runtime environment we are in. You can customize this by
// setting the ENVIRONMENT setting at compile time.

// Attempt to auto-detect the environment
var ENVIRONMENT_IS_WEB = !!globalThis.window;
var ENVIRONMENT_IS_WORKER = !!globalThis.WorkerGlobalScope;
// N.b. Electron.js environment is simultaneously a NODE-environment, but
// also a web environment.
var ENVIRONMENT_IS_NODE = globalThis.process?.versions?.node && globalThis.process?.type != 'renderer';
var ENVIRONMENT_IS_SHELL = !ENVIRONMENT_IS_WEB && !ENVIRONMENT_IS_NODE && !ENVIRONMENT_IS_WORKER;

// --pre-jses are emitted after the Module integration code, so that they can
// refer to Module (if they choose; they can also define Module)


var programArgs = [];
var thisProgram = './this.program';
var quit_ = (status, toThrow) => {
  throw toThrow;
};

var _scriptName;

if (ENVIRONMENT_IS_WORKER) {
  _scriptName = self.location.href;
}

// `/` should be present at the end if `scriptDirectory` is not empty
var scriptDirectory = '';
function locateFile(path) {
  if (Module['locateFile']) {
    return Module['locateFile'](path, scriptDirectory);
  }
  return scriptDirectory + path;
}

// Hooks that are implemented differently in different runtime environments.
var readAsync, readBinary;

if (ENVIRONMENT_IS_SHELL) {

} else

// Note that this includes Node.js workers when relevant (pthreads is enabled).
// Node.js workers are detected as a combination of ENVIRONMENT_IS_WORKER and
// ENVIRONMENT_IS_NODE.
if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
  try {
    scriptDirectory = new URL('.', _scriptName).href; // includes trailing slash
  } catch {
    // Must be a `blob:` or `data:` URL (e.g. `blob:http://site.com/etc/etc`), we cannot
    // infer anything from them.
  }

  if (!(globalThis.window || globalThis.WorkerGlobalScope)) throw new Error('not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)');

  {
// include: web_or_worker_shell_read.js
if (ENVIRONMENT_IS_WORKER) {
    readBinary = (url) => {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', url, false);
      xhr.responseType = 'arraybuffer';
      xhr.send(null);
      return new Uint8Array(/** @type{!ArrayBuffer} */(xhr.response));
    };
  }

  readAsync = async (url) => {
    assert(!isFileURI(url), "readAsync does not work with file:// URLs");
    var response = await fetch(url, { credentials: 'same-origin' });
    if (response.ok) {
      return response.arrayBuffer();
    }
    throw new Error(response.status + ' : ' + response.url);
  };
// end include: web_or_worker_shell_read.js
  }
} else
{
  throw new Error('environment detection error');
}

var out = console.log.bind(console);
var err = console.error.bind(console);

var IDBFS = 'IDBFS is no longer included by default; build with -lidbfs.js';
var PROXYFS = 'PROXYFS is no longer included by default; build with -lproxyfs.js';
var WORKERFS = 'WORKERFS is no longer included by default; build with -lworkerfs.js';
var FETCHFS = 'FETCHFS is no longer included by default; build with -lfetchfs.js';
var ICASEFS = 'ICASEFS is no longer included by default; build with -licasefs.js';
var JSFILEFS = 'JSFILEFS is no longer included by default; build with -ljsfilefs.js';
var OPFS = 'OPFS is no longer included by default; build with -lopfs.js';

var NODEFS = 'NODEFS is no longer included by default; build with -lnodefs.js';

// perform assertions in shell.js after we set up out() and err(), as otherwise
// if an assertion fails it cannot print the message

assert(!ENVIRONMENT_IS_WEB, 'web environment detected but not enabled at build time (add `web` to `-sENVIRONMENT` to enable)');

assert(!ENVIRONMENT_IS_NODE, 'node environment detected but not enabled at build time (add `node` to `-sENVIRONMENT` to enable)');

assert(!ENVIRONMENT_IS_SHELL, 'shell environment detected but not enabled at build time (add `shell` to `-sENVIRONMENT` to enable)');

// end include: shell.js

// include: preamble.js
// === Preamble library stuff ===

// Documentation for the public APIs defined in this file must be updated in:
//    site/source/docs/api_reference/preamble.js.rst
// A prebuilt local version of the documentation is available at:
//    site/build/text/docs/api_reference/preamble.js.txt
// You can also build docs locally as HTML or other formats in site/
// An online HTML version (which may be of a different version of Emscripten)
//    is up at https://emscripten.org/docs/api_reference/preamble.js.html

var wasmBinary;

if (!globalThis.WebAssembly) {
  err('no native wasm support detected');
}

// Wasm globals

var wasmModule;

//========================================
// Runtime essentials
//========================================

// whether we are quitting the application. no code should run after this.
// set in exit() and abort()
var ABORT = false;

// set by exit() and abort().  Passed to 'onExit' handler.
// NOTE: This is also used as the process return code in shell environments
// but only when noExitRuntime is false.
var EXITSTATUS;

// In STRICT mode, we only define assert() when ASSERTIONS is set.  i.e. we
// don't define it at all in release modes.  This matches the behaviour of
// MINIMAL_RUNTIME.
// TODO(sbc): Make this the default even without STRICT enabled.
/** @type {function(*, string=)} */
function assert(condition, text) {
  if (!condition) {
    abort('Assertion failed' + (text ? ': ' + text : ''));
  }
}

// We used to include malloc/free by default in the past. Show a helpful error in
// builds with assertions.

/**
 * Indicates whether filename is delivered via file protocol (as opposed to http/https)
 * @noinline
 */
var isFileURI = (filename) => filename.startsWith('file://');

// include: runtime_common.js
// include: runtime_exceptions.js
// Base Emscripten EH error class
class EmscriptenEH {}

class EmscriptenSjLj extends EmscriptenEH {}

// end include: runtime_exceptions.js
// include: runtime_debug.js
var runtimeDebug = true; // Switch to false at runtime to disable logging at the right times

// Used by XXXXX_DEBUG settings to output debug messages.
function dbg(...args) {
  if (!runtimeDebug && typeof runtimeDebug !== 'undefined') return;
  // TODO(sbc): Make this configurable somehow.  Its not always convenient for
  // logging to show up as warnings.
  console.warn(...args);
}

// Endianness check
(() => {
  const h16 = new Int16Array(1);
  const h8 = new Int8Array(h16.buffer);
  h16[0] = 0x6373;
  if (h8[0] !== 0x73 || h8[1] !== 0x63) abort('Runtime error: expected the system to be little-endian! (Run with -sSUPPORT_BIG_ENDIAN to bypass)');
})();

function consumedModuleProp(prop) {
  let value = Module[prop];
  const msg = `Attempt to modify \`Module.${prop}\` after it has already been processed.  This can happen, for example, when code is injected via '--post-js' rather than '--pre-js'`;
  if (Array.isArray(value)) {
    value = new Proxy(value, {
      set(target, key, val) {
        abort(msg);
        return false;
      },
      defineProperty(target, key, descriptor) {
        abort(msg);
        return false;
      },
      deleteProperty(target, key) {
        abort(msg);
        return false;
      }
    });
  }
  Object.defineProperty(Module, prop, {
    configurable: true,
    get() { return value; },
    set() {
      abort(msg);
    }
  });
}

function makeInvalidEarlyAccess(name) {
  return () => assert(false, `call to '${name}' via reference taken before Wasm module initialization`);

}

function ignoredModuleProp(prop) {
  if (Object.getOwnPropertyDescriptor(Module, prop)) {
    abort(`\`Module.${prop}\` was supplied but \`${prop}\` not included in INCOMING_MODULE_JS_API`);
  }
}

// forcing the filesystem exports a few things by default
function isExportedByForceFilesystem(name) {
  return name === 'FS_createPath' ||
         name === 'FS_createDataFile' ||
         name === 'FS_createPreloadedFile' ||
         name === 'FS_preloadFile' ||
         name === 'FS_unlink' ||
         name === 'addRunDependency' ||
         // The old FS has some functionality that WasmFS lacks.
         name === 'FS_createLazyFile' ||
         name === 'FS_createDevice' ||
         name === 'removeRunDependency';
}

function missingLibrarySymbol(sym) {

  // Any symbol that is not included from the JS library is also (by definition)
  // not exported on the Module object.
  unexportedRuntimeSymbol(sym);
}

function unexportedRuntimeSymbol(sym) {
  if (!Object.getOwnPropertyDescriptor(Module, sym)) {
    Object.defineProperty(Module, sym, {
      configurable: true,
      get() {
        let msg = `'${sym}' was not exported. add it to EXPORTED_RUNTIME_METHODS (see the Emscripten FAQ)`;
        if (isExportedByForceFilesystem(sym)) {
          msg += '. Alternatively, forcing filesystem support (-sFORCE_FILESYSTEM) can export this for you';
        }
        abort(msg);
      },
    });
  }
}

// end include: runtime_debug.js
// include: runtime_stack_check.js
const stackCookie1 = 0x02135467;
const stackCookie2 = 0x89BACDFE;

// Initializes the stack cookie. Called at the startup of main and at the startup of each thread in pthreads mode.
function writeStackCookie() {
  let max = _emscripten_stack_get_end();
  assert((max & 3) == 0);
  // If the stack ends at address zero we write our cookies 4 bytes into the
  // stack.  This prevents interference with SAFE_HEAP and ASAN which also
  // monitor writes to address zero.
  if (max == 0) {
    max += 4;
  }
  // The stack grow downwards towards _emscripten_stack_get_end.
  // We write cookies to the final two words in the stack and detect if they are
  // ever overwritten.
  HEAPU32[((max)>>2)] = stackCookie1;
  HEAPU32[(((max)+(4))>>2)] = stackCookie2;
  // Also test the global address 0 for integrity.
  HEAPU32[((0)>>2)] = 1668509029;
}

function u32ToHexString(num) {
  return '0x' + (num >>> 0).toString(16).padStart(8, '0');
}

function checkStackCookie() {
  if (ABORT) return;
  let max = _emscripten_stack_get_end();
  // See writeStackCookie().
  if (max == 0) {
    max += 4;
  }
  const val1 = HEAPU32[((max)>>2)];
  const val2 = HEAPU32[(((max)+(4))>>2)];
  if (val1 != stackCookie1 || val2 != stackCookie2) {
    abort(`Stack overflow! Stack cookie has been overwritten at ${ptrToString(max)}, expected hex dwords ${u32ToHexString(stackCookie2)} and ${u32ToHexString(stackCookie1)}, but received ${u32ToHexString(val2)} ${u32ToHexString(val1)}`);
  }
  // Also test the global address 0 for integrity.
  if (HEAPU32[((0)>>2)] != 0x63736d65 /* 'emsc' */) {
    abort('Runtime error: The application has corrupted its heap memory area (address zero)!');
  }
}
// end include: runtime_stack_check.js
// include: binaryDecode.js
// Prevent Closure from minifying the binaryDecode() function, or otherwise
// Closure may analyze through the WASM_BINARY_DATA placeholder string into this
// function, leading into incorrect results.
/** @noinline */
function binaryDecode(bin, expectedLength) {
  assert(bin.length === expectedLength, `The embedded Wasm binary is ${bin.length} characters long, but should be ${expectedLength}: this file was not read as UTF-8. See the documentation on SINGLE_FILE_BINARY_ENCODE for ways to address this issue`);
  for (var i = 0, l = bin.length, o = new Uint8Array(l), c; i < l; ++i) {
    c = bin.charCodeAt(i);
    o[i] = ~c >> 8 & c; // Recover the null byte in a manner that is compatible with https://crbug.com/453961758
  }
  return o;
}
// end include: binaryDecode.js
// Memory management

var runtimeInitialized = false;



// When ALLOW_MEMORY_GROWTH is enabled, the conversion from Wasm
// memory to ArrayBuffer requires some additional logic.
function getMemoryBuffer() {
  return wasmMemory.buffer;
}

function updateMemoryViews() {
  // If we already have a heap that is resizeable/growable buffer we don't
  // need to do anything in updateMemoryViews.
  if (HEAP8?.buffer?.resizable) return;
  var b = getMemoryBuffer();
  HEAP8 = new Int8Array(b);
  
  HEAPU8 = new Uint8Array(b);
  
  HEAP32 = new Int32Array(b);
  HEAPU32 = new Uint32Array(b);
  
  
  HEAP64 = new BigInt64Array(b);
  
}

// include: memoryprofiler.js
// end include: memoryprofiler.js
// end include: runtime_common.js
assert(globalThis.Int32Array && globalThis.Float64Array && Int32Array.prototype.subarray && Int32Array.prototype.set,
       'JS engine does not provide full typed array support');

function preRun() {
  var preRun = Module['preRun'];
  if (preRun) {
    if (typeof preRun === 'function') preRun = [preRun];
    onPreRuns.push(...preRun);
  }
  consumedModuleProp('preRun');
  // Begin ATPRERUNS hooks
  callRuntimeCallbacks(onPreRuns);
  // End ATPRERUNS hooks
}

function initRuntime() {
  assert(!runtimeInitialized);
  runtimeInitialized = true;

  checkStackCookie();

  // No ATINITS hooks

  wasmExports['__wasm_call_ctors']();

  // No ATPOSTCTORS hooks

  checkStackCookie();
}

function postRun() {
  checkStackCookie();

  var postRun = Module['postRun'];
  if (postRun) {
    if (typeof postRun === 'function') postRun = [postRun];
    onPostRuns.push(...postRun);
  }
  consumedModuleProp('postRun');

  // Begin ATPOSTRUNS hooks
  callRuntimeCallbacks(onPostRuns);
  // End ATPOSTRUNS hooks
}

/**
 * @param {string|number=} what
 */
function abort(what) {
  Module['onAbort']?.(what);

  what = `Aborted(${what})`;
  // TODO(sbc): Should we remove printing and leave it up to whoever
  // catches the exception?
  err(what);

  ABORT = true;

  // Use a wasm runtime error, because a JS error might be seen as a foreign
  // exception, which means we'd run destructors on it. We need the error to
  // simply make the program stop.
  // FIXME This approach does not work in Wasm EH because it currently does not assume
  // all RuntimeErrors are from traps; it decides whether a RuntimeError is from
  // a trap or not based on a hidden field within the object. So at the moment
  // we don't have a way of throwing a wasm trap from JS. TODO Make a JS API that
  // allows this in the wasm spec.
  throw new WebAssembly.RuntimeError(what);
}

// show errors on likely calls to FS when it was not included
function fsMissing() {
  abort('Filesystem support (FS) was not included. The problem is that you are using files from JS, but files were not used from C/C++, so filesystem support was not auto-included. You can force-include filesystem support with -sFORCE_FILESYSTEM');
}
var FS = {
  init: fsMissing,
  createDataFile: fsMissing,
  createPreloadedFile: fsMissing,
  createLazyFile: fsMissing,
  open: fsMissing,
  mkdev: fsMissing,
  registerDevice:  fsMissing,
  analyzePath: fsMissing,
  ErrnoError: fsMissing,
};


function createExportWrapper(name, func, nargs) {
  assert(func);
  return (...args) => {
    assert(runtimeInitialized, `native function \`${name}\` called before runtime initialization`);
    // Only assert for too many arguments. Too few can be valid since the missing arguments will be zero filled.
    assert(args.length <= nargs, `native function \`${name}\` called with ${args.length} args but expects ${nargs}`);
    return func(...args);
  };
}

var wasmBinaryFile;

function findWasmBinary() {
  return binaryDecode(' asm   Ø!``|` `~~`  ` ` ` ` `~```~`` `|`||`~`|`~` |` `~ ` ~`||`~~ `~~|```~`~`|~` Íenv__cxa_throw wasi_snapshot_preview1clock_time_get 	envemscripten_resize_heap \nenv	_abort_js wasi_snapshot_preview1fd_close \nwasi_snapshot_preview1fd_write wasi_snapshot_preview1fd_seek \n\r\n\n\n\n\n\n\r\n\r\n\n\n\n\r\n\r\n\n\n\r\n\n\n\r \r\r\r\n\n\n\n\n\n\n\n\n\r\n\r\r \n\n\n\n\n\n\n\n\n\r\r \n\r\r\n\n\n\r\n\n\n\n\n\r\r\n\r \r\n\n\r\r  \n\n\r\n  \n\n \r\n\r \r \n \n \r \n\r\n\n\r\r  \r\r\n\n\r\r\r\r\r\r\n\n\r\r\r\n\n\n\n  \n\n\n\n\n\n\n\np#AA A  A AÍmemory __wasm_call_ctors __indirect_function_table muat kedalamanTerburuk 0jalankan 2\rwaktuTerakhir :\rulangTerakhir ;fflush ×strerror ômalloc Ñfree ÓsetThrew ¡emscripten_stack_init ¬emscripten_stack_get_free ­emscripten_stack_get_base ®emscripten_stack_get_end ¯_emscripten_stack_restore _emscripten_stack_alloc emscripten_stack_get_current  __rodata_start__rodata_end	; A¨©«ÎÏÞß\nö° ¬³Ï# A k! $    6  6  6  6@@ ( ( FAqE\r  A6@ ( ( (j ,   ( ( ,  GAqE\r  A 6  ( ( ( (Aj 6 (! A j$  a# Ak! $    6 (!@@  AqE\r   !  ! ! Aj$  T# Ak! $    6  6 (!    (j6 (! Aj$  8# Ak!   6 (- Av!A ! Aÿq AÿqGAq# Ak!   6 ((\'# Ak!   6 (- Aÿ qAÿq?# Ak! $    6 (Â Ã ! Aj$  Á# A k! $    6  6  6  6@@ ( ( j ( JAqE\r   (6  ( ( (A  6  ( ( (Aj ( (j 6 (! A j$  K# Ak! $    6 (! A 6 B 7  A   Aj$  e# Ak! $    6  6 (!    À jAj   (jAjÁ  Aj$ 9# Ak! $    6 (É ! Aj$  ¾# Ak! $    6 (!@@  AqE\r    6 © ! A :   Ajª  A «    6 ¬ ! A :   Ajª  A ­   (®  Aj$ ¬# A k! $    6  6  ( 6  ( 6 A 6 A 6@@ ( (j (LAqE\r A 6@ ( (H!A ! Aq! !@ E\r  ( ( (j ,   ( ( ,  F!@ AqE\r   (Aj6@ ( (FAqE\r   (Aj6  (Aj6  (! A j$  9# Ak! $    6 ( ! Aj$  T# Ak! $    6  6 (!    (j6 (! Aj$  a# Ak! $    6 (!@@  AqE\r  © ! ¬ ! ! Aj$  % A  A A A  <# Ak! $    6 (!   Aj$  7# Ak! $    6A   Aj$ 5# Ak!   6 (! A 6  A 6 A 6 L# Ak! $    6 (! Aj   Aj  Aj$  1# Ak!   6  6 (!  (6  # Ak! $    6 (!@ ( ¥ A GAqE\r  (    ( Ñ  ( Ò  ( ¥  ( Ó Ô  Aj$ # A k! $    6A    Aj   (6@@ (!A !Aÿ -   AÿqGAqE\r@@ (,  A\nFAqE\r A  Aj¡  Aj  (! Aj ,  ¢   (Aj6 @ Aj£ Aq\r A  Aj¡ A ¤ ! Ajö  A j$  [# Ak! $    6 (!  ¤ 6  ¥ ¦   (§  Aj$ B# Ak! $    6  6 ( (¨  Aj$ G# Ak! $    6  :  (!  , ÷  Aj$  ?# Ak! $    6 ( A FAq! Aj$  9# Ak! $    6 (¯ ! Aj$  # Ak!   6 (( # Ak! $    6  6 (!  Ý 6@@ ( (GAqE\r Ò ! (Atj!  6  Û Þ    (ß  Aj$ e# Ak! $    6  6 (!  Õ  (Alj Õ  ¤ AljÖ  Aj$ ã# AÀ k! $    6<  68 (<!  Ý 64 ¤  Ó G!  (86(  6,  A4j60  A4j6  (86   6$  (06  )(7  ($6  )7  Aq Aj á   (4ß  â ! AÀ j$  # Ak!   6 (( 2# Ak!   6  6 (-  ! ( :  +# Ak!   6  6 ( (69# Ak! $    6 (È ! Aj$  V# Ak!   6  6 (! - ! - !Aÿ !   q Aqr:    - q: e# Ak! $    6  6 (!    (jAj    jAjÁ  Aj$ # Ak!   6 ((~|# A0k! $    6,  6( B 7  A 6@ ( ((H!A ! Aq! !@ E\r  (A ¤ H!@ AqE\r  (! A  ±  ­7@@ ) 4,YAqE\r  ) 4,}B| (,Aj¬|!B!  7@ ) ) UAqE\r   )7   (Aj6 ) ¹!	 A0j$  	I# Ak! $    6  6 (¥  (Alj! Aj$  ~~||# Ak! $    6t  6p  6l  9` (p! AÔ j  AÓ j³ @ (lA ¤ JAqE\r  A ¤ 6l@@ (t\r  AÔ j  (l° D     @¯@dAqE\r  D      ð¿9x A6L B 7@ A 6< ¡ 70 A ·9(@ B 7@ A 6$@@ ($ (lHAqE\r@@ (t\r  )@! ($!A  ± ! AÔ j!	A !\n    	 \n \n ¬|7@ )@! ($!  A  ±  AÔ j ¬|7@  ($Aj6$   (<Aj6< ¡ 7  Aj A0j´ 7 Aj Ajµ   Aj¶ 9( +( +`c!\rA ! \rAq! !@ E\r  (<AÐH! Aq\r  +( (<·£!A  9   (<!A  6¨   )@¹9x A6L AÔ jö  +x! Aj$  Y# Ak! $    6  6  6 (!  ( ( õ  Aj$  n~# A k! $    6  6  (· 7  (· 7   Aj ¸ 7 )! A j$  W# Ak! $    6  6 (!  (¹ 9   ¶ 9  Aj$  # Ak!   6 (+ )# Ak!   6  () 7 )~# A0k! $    6$  6   ($) 7 Aj¼ !  ( ) 7   Aj¼ }7 A(j Aj½  )(! A0j$  N|# Ak! $    6 (!  Aj ¾ 9 +! Aj$   A +   A (¨ # Ak!   6 () 4# Ak!   6  6 (!  () 7  h|# A k! $    6  6  (¼ ¹D    .A£9 Aj Aj¿  +! A j$  4# Ak!   6  6 (!  (+ 9  ^# Ak! $    6 (!@@  AqE\r  Ä !A! Ak! Aj$  %# Ak!   6  6  6a# Ak! $    6 (!@@  AqE\r  Å ! Æ ! ! Aj$  # Ak!   6 ()# Ak!   6 ((AÿÿÿÿqA t# Ak!   6 (( 9# Ak! $    6 (Ç ! Aj$  # Ak!   6 (# Ak!   6 (9# Ak! $    6 ( ! Aj$  E# Ak! $    6  6 ( (Î ! Aj$  ,A !      A¬ A   "# Ak!   6 (AKAqK# Ak! $    6A !  (Ï  A A   p# Ak! $    6  6 (! (!@@ Aj  Ð AqE\r  (! (! ! Aj$  V# Ak! $    6  6 (!  (ò  A Aj6  Aj$  9# Ak!   6  6  6 ((  (( IAqa# Ak! $    6 (!  Õ  ¤ Alj Õ  Ó AljÖ  Aj$ # Ak!   6 (9# Ak! $    6 (Ø ! Aj$  M# Ak! $    6  6  6 ( ( (×  Aj$ 9# Ak! $    6 (Ú ! Aj$  k# Ak! $    6  6  6 (! Õ  Õ  Ó Alj ( (Ù  Aj$ J# Ak! $    6  6  6 ( (AÜ  Aj$ # Ak!   6 ((,# Ak!   6  6  6  6 <# Ak! $    6 (( Û ! Aj$  # Ak!   6 (# Ak! $    6  6  6  (Al6 @@ (Ì AqE\r  ( (  (ï  ( ( ê  Aj$ ,# Ak!   6 (! (  (AljA# Ak! $    6  6 ( (à  Aj$ 8# Ak!   6  6 (!  ( ( kAm6=# Ak! $    6  6 (ö  Aj$ \\# Ak! $    : A !Aÿ@@ -  AÿqGAqE\r  ã  ä  Aj$ K# Ak! $    6  (å 6 AjAæ ! Aj$  U# Ak! $    6 (! ( ( ç  (!  ( Aj6  Aj$ M# Ak! $    6 (! ( (è ! (  6  Aj$ U# Ak! $    6 (!   Ý   6 (! Aj$  /# Ak!   6  6 ((  (Alj# A k! $    6  6 (! Aj Aé  Ò  (Û  (ê   (Aj6 Ajë  A j$ á# A k! $    6  6 (!  ¤ Ajð ! ¤ ! Ò ! Aj   ñ   Ajò 6 Ò  (Û  (ê  (Aj!  6 Aj ó   Ajô  (! Ajõ  A j$  ~# Ak! $    6  6  6 (!  (6   (Ý 6  ( (Alj6 (  (ì  Aj$  M# Ak! $    6  6  6 ( ( (í  Aj$ # Ak! $    6 (!  6 (  (ß @ ( (GAqE\r  (  ( ( ¥ kAm§  (! Aj$  q# Ak! $    6  6 (!  Õ  ¤ Alj Õ  ¤ Alj (AljÖ  Aj$ I# Ak! $    6  6  6 ( (î  Aj$ º# Ak! $    6  6 (!  6 (ï @@ ( Aq\r  (!  (6  ) 7       (Å Ã  ( ø  (! Aj$  # Ak!   6Á# A k! $    6  6 (!  ö 6@ ( (KAqE\r ÷    Ó 6@@ ( (AvOAqE\r   (6  (At6  Aj AjÊ ( 6 (! A j$  á# A k! $    6  6  6  6 (!  6  (ø @ (A KAqE\r  ù ! (! Aj  ú   (û   (6  ü  (Alj6   (  ( ý   (þ  (! A j$  ,# Ak!   6 (! ( (Alj8# Ak!   6  6 (!  ( (kAm6d# Ak! $    6  6 (! ÿ  (  Aj Aj   (  Aj$ {# Ak! $    6 (!  6  @ ü A GAqE\r  ù  ü   Ô  (! Aj$  b# Ak! $    6  (  6  6 Aj Aj ( ! Aj$   A§ Í  C# Ak!   6  6 (! A 6  A 6 A 6 A 6 # Ak!   6 (O# Ak! $   6  6   ( (  (  Aj$ +# Ak!   6  6 ( (6 # Ak!   6 (( V# Ak! $    6  6  6 (!  (6  (ó  Aj$ +# Ak!   6  6 ( (6a# Ak! $    6 (!  Ú  ¯ Alj Ú  Ø Alj  Aj$ ì# A k! $    6  6  6  6 (! (! (( !  A  kAlj6  ((  (( Alj6  (( Û  (Û  (Û    ( ò ý  (A 6   ( ( (   (6  A j$ e# Ak! $    6  6 (!  Ú  Ø Alj Ú  (Alj  Aj$ A# Ak! $    6 (!     Aj$ # Ak!   6 ((# Ak!   6 (9# Ak! $    6 ( ! Aj$  	  E# Ak! $    6  6 ( ( ! Aj$  p# Ak! $    6  6 (! (!@@ Aj  Ð AqE\r  (! (! ! Aj$  # Ak!   6AÕªÕª	 Aÿÿÿÿg# Ak! $    6  6 (!@ (  KAqE\r Ë   (A ! Aj$  B# Ak!   6  6  6 (!  (6   (6 # Ak! $    6  6  (Al6 @@ (Ì AqE\r   (  (ë 6  ( ç 6 (! Aj$  k# Ak! $    6  6  6 (! Ú  Ú  Ø Alj ( (Ù  Aj$ ~# Ak! $    6  6  6  6  ( Û ! (Û ! ( (kAmAl!@ E\r    ü\n   Aj$ v# Ak! $    6  6  6  6  (! Aj (  Aj (  Aj (   Aj$ P# Ak!   6  6  (( 6 (( ! ( 6  (! ( 6 P# Ak!   6  6  (( 6 (( ! ( 6  (! ( 6 # Ak!   6 ((A# Ak! $    6  6 ( (  Aj$ # Ak! $    6  6 (!  ò 6 @@ ( ( GAqE\r ù ! ( Atj!  6   Û Þ    ( ó  Aj$ # Ak!   6 (O# Ak! $    6  6 (! Aj   (! Aj$  1# Ak!   6  6 (!  (6  	   A é A G!@@@  AqE\r  E\r  Aÿq!@  -   F\r Aj"A G!  Aj" AqE\r \r  E\r@  -   AÿqF\r  AI\r  AÿqAl!@A  (  s"k rAxqAxG\r  Aj!  A|j"AK\r  E\r Aÿq!@@  -   G\r     Aj!  Aj"\r A u  !@@  AqE\r   !@ -  E\r Aj"Aq\r @ "Aj!A ( "k rAxqAxF\r @ "Aj! -  \r    k A¬  @  \r A    6 A,~  A 6   BëÜ"7     BëÜ~}># A k"$ @@  AI\r  A6 A!A!  B Aj  \r  Aj )   )7  )7 A ! A j$  b~# Ak" $ @A    E\r  ( AÓ ù    ) !  4!  Aj$   BëÜ~| ? Atd~@@  ­B|BøÿÿÿA (Ð " ­|"BÿÿÿÿV\r ¢  §"O\r  \r A06 AA  6Ð   	    @ E\r     ü    @ E\r     ü\n          (<§   # A k"$    ("6  (!  6  6   k"6  j!@@@@@  (< AjAr Aj  F""AA " Aj  E\r  !@  ("F\r@ AJ\r  ! AA   ("K"	j" (   A  	k"j6  AA 	j" (  k6   k! !  (<   	k" Aj  E\r  AG\r    (,"6   6     (0j6 !A !  A 6  B 7    ( A r6  AF\r   (k! A j$  K# Ak"$     Aÿq Aj  ! )! Aj$ B     (<  ª   A $ A AjApq$  # # k #  #  A* °  A¸ N± ! A A 6è A   6Ð A A A k6ì A A (ì 6ð  A    AÐ  µ AÔ   AÐ  ¶ \\    (H"Aj r6H@  ( "AqE\r    A r6 A  B 7    (,"6   6     (0j6A   A   "  k  ¬A!@@  E\r  Aÿ M\r@@A (ð ( \r  AqA¿F\r A6 @ AÿK\r    A?qAr:    AvAÀr:  A@@ A°I\r  A@qAÀG\r   A?qAr:    AvAàr:     AvA?qAr: A@ A|jAÿÿ?K\r    A?qAr:    AvAðr:     AvA?qAr:    AvA?qAr: A A6 A!    :  A @  \r A    A » ~@  ½"B4§Aÿq"AÿF\r @ \r @@  D        b\r A !  D      ðC¢ ½ !  ( A@j!  6     Axj6  BÿÿÿÿÿÿÿBð?¿!   ® @@ AH\r   D      à¢! @ AÿO\r  Axj!  D      à¢!  Aý AýIApj! AxJ\r   D      `¢! @ A¸pM\r  AÉj!  D      `¢!  Aðh AðhKAj!   Aÿj­B4¿¢S~@@ AÀ qE\r   A@j­!B ! E\r  AÀ  k­  ­"!  !   7    7S~@@ AÀ qE\r   A@j­!B ! E\r  AÀ  k­  ­"!  !   7    7©~# A k"$  Bÿÿÿÿÿÿ?!@@ B0Bÿÿ"§"AÿjAýK\r   B< B! Aj­!@@  Bÿÿÿÿÿÿÿÿ" BT\r  B|!  BR\r  B |!B   BÿÿÿÿÿÿÿV"!  ­ |!@   P\r  BÿÿR\r   B< BB! Bÿ!@ AþM\r B ! Bÿ!@Aø Aø  P"" k"Að L\r B !B !   BÀ  !A !@  F\r  Aj   A k¿  ) )B R!     À  ) "B< )B! @@ Bÿÿÿÿÿÿÿÿ ­"BT\r   B|!  BR\r   B  |!   B    BÿÿÿÿÿÿÿV"!  ­! A j$  B4 B  ¿æ@@ ("\r A ! ¹ \r (!@   ("kM\r      ($  @@ (PA H\r  E\r  !@@   j"Aj-  A\nF\r Aj"E\r      ($  " I\r  k! (!  !A !   ¦   ( j6  j! ,@    l" Â " G\r  A    næ# AÐk"$   6Ì A jA A(ü   (Ì6È@@A   AÈj AÐ j A j  Å A N\r A!     ( "A_q6 @@@@  (0\r   AÐ 60  A 6  B 7  (,!   6,A !  (\rA!  ¹ \r    AÈj AÐ j A j  Å ! A q!@ E\r   A A   ($    A 60   6,  A 6  (!  B 7 A !    ( " r6 A  A q!  AÐj$   ~# AÀ k"$   6< A)j! A\'j!	 A(j!\nA !A !@@@@@A !@  AÿÿÿÿsJ\r  j! (<"\r!@@@@@@ \r-  "E\r @@@@ Aÿq"\r  ! A%G\r !@@ - A%F\r  ! Aj! - ! Aj"! A%F\r   6<  \rk" Aÿÿÿÿs"J\r\n@  E\r    \r Æ  \r Aj!A!@ , APj"A	K\r  - A$G\r  Aj!A! !  6<A !@@ ,  "A`j"AM\r  !A ! !A t"AÑqE\r @  Aj"6<  r! , "A`j"A O\r !A t"AÑq\r @@ A*G\r @@ , APj"A	K\r  - A$G\r @@  \r   AtjA\n6 A !  Atj( ! Aj!A! \r Aj!@  \r   6<A !A !  ( "Aj6  ( !A !  6< AJ\rA  k! AÀ r! A<jÇ "A H\r (<!A !A!@@ -  A.F\r A !@ - A*G\r @@ , APj"A	K\r  - A$G\r @@  \r   AtjA\n6 A !  Atj( ! Aj! \r Aj!@  \r A !  ( "Aj6  ( !  6< AJ!  Aj6< A<jÇ !A! (<!@ !A! ",  "AjAFI\r Aj! A:l jA j-  "AjAÿqAI\r   6<@@ AF\r  E\r\r@ A H\r @  \r   Atj 6 \r   Atj) 70  E\r	 A0j   È  AJ\rA !  E\r	  -  A q\r Aÿÿ{q"  AÀ q!A !A ! \n!@@@@@@@@@@@@@@@@@ -  "À"ASq  AqAF  "A¨j!	\n  \n!@ A¿j  AÓ F\rA !A ! )0!A !@@@@@@@   (0 6  (0 6  (0 ¬7  (0 ;  (0 :   (0 6  (0 ¬7  A AK! Ar!Aø ! )0" \n A qÉ !\rA !A ! P\r AqE\r AvA j!A! )0" \nÊ !\rA !A ! AqE\r   \rk"  J!@ )0"BU\r  B  }"70A!A !@ AqE\r A!A !A A  Aq"!  \nË !\r  A Hq\r Aÿÿ{q  !@ B R\r  \r  \n!\r \n!A !  \n \rk Pj"  J!\r - 0! (0"A§  !\r \r \r Aÿÿÿÿ AÿÿÿÿIº "j!@ AL\r  ! !\r ! ! -  \r )0"PE\rA !	@ E\r  (0!A !  A  A  Ì  A 6  >  Aj60 Aj!A!A !@@ ( "E\r Aj ¼ "A H\r   kK\r Aj!  j" I\r A=! A H\r\r  A    Ì @ \r A !A ! (0!@ ( "\rE\r Aj \r¼ "\r j" K\r   Aj \rÆ  Aj!  I\r   A    AÀ sÌ     J!	  A Hq\r\nA=!   +0        "A N\r - ! Aj!   \r\n E\rA!@@  Atj( "E\r  Atj   È A! Aj"A\nG\r @ A\nI\r A!@  Atj( \rA! Aj"A\nF\r A!  : \'A! 	!\r \n! ! \n!   \rk"  J" AÿÿÿÿsJ\rA=!   j"  J" K\r  A    Ì     Æ   A0   AsÌ   A0  A Ì    \r Æ   A    AÀ sÌ A !A=!  6 A! AÀ j$   @  -  A q\r     Â {A !@  ( ",  APj"A	M\r A @A!@ AÌ³æ K\r A  A\nl"j  AÿÿÿÿsK!   Aj"6  , ! ! ! APj"A\nI\r  ¾ @@@@@@@@@@@@@@@@@@@ Awj 	\n\r  ( "Aj6    ( 6   ( "Aj6    4 7   ( "Aj6    5 7   ( "Aj6    4 7   ( "Aj6    5 7   ( AjAxq"Aj6    ) 7   ( "Aj6    2 7   ( "Aj6    3 7   ( "Aj6    0  7   ( "Aj6    1  7   ( AjAxq"Aj6    ) 7   ( "Aj6    5 7   ( AjAxq"Aj6    ) 7   ( AjAxq"Aj6    ) 7   ( "Aj6    4 7   ( "Aj6    5 7   ( AjAxq"Aj6    + 9       5 @  P\r @ Aj"  §Aq-    r:    B" B R\r  . @  P\r @ Aj"  §AqA0r:    B" B R\r  ~@  BT\r @ Aj"  " B\n" B\n~}§A0r:   BÿÿÿÿV\r   §!@  B\nT\r @ Aj" " A\nn"A\nlkA0r:   Aã K\r @ E\r  Aj" A0r:   # Ak"$ @  L\r  AÀq\r     k"A AI"¥ @ \r @   AÆ  A~j"AÿK\r     Æ  Aj$      A A Ä Ä~~|# A°k"$ A ! A 6¬@@ Ð "	BU\r  "Ð !	A!\nA !@ AqE\r A!\nA !A A  Aq"\n! \nE!@@ 	Bøÿ Bøÿ R\r   A   \nAj" Aÿÿ{qÌ     \nÆ   Aü Aù  A q"\rA¢ Aý  \r  bAÆ   A    AÀ sÌ     J! Aj!@@@@  A¬j½ "  "D        a\r   (¬"Aj6¬ A r"Aá G\r A r"Aá F\rA  A H! (¬!  Acj"6¬A  A H! D      °A¢! A Aè A Hj"!\r@ \r ü"6  \rAj!\r  ¸¡D    eÍÍA¢"D        b\r @@ AN\r  ! ! \r! ! !@ A AI!@ \rA|j" I\r  ­!B !	@  5   	|" BëÜ"	BëÜ~}>  A|j" O\r  BëÜT\r  A|j" 	> @@ \r" M\r A|j"\r( E\r   (¬ k"6¬ !\r A J\r @ AJ\r  AjA	nAj! Aæ F!@A  k"\rA	 \rA	I!@@  I\r A A ( !\rAëÜ v!A tAs!A ! !\r@ \r \r( " v j6   q l! \rAj"\r I\r A A ( !\r E\r   6  Aj!  (¬ j"6¬   \rj" "\r Atj   \rkAu J! A H\r A !@  O\r   kAuA	l!A\n!\r ( "A\nI\r @ Aj!  \rA\nl"\rO\r @ A   Aæ Fk A G Aç Fqk"\r  kAuA	lAwjN\r  A`Aìc A Hj \rAÈ j"A	m"Atj!A\n!\r@  A	lk"AJ\r @ \rA\nl!\r Aj"AG\r  Aj!@@ ( "  \rn" \rlk"\r   F\r@@ Aq\r D      @C! \rAëÜG\r  M\r A|j-  AqE\rD     @C!D      à?D      ð?D      ø?  FD      ø?  \rAv"F  I!@ \r  -  A-G\r  ! !   k"6     a\r    \rj"\r6 @ \rAëÜI\r @ A 6 @ A|j" O\r  A|j"A 6   ( Aj"\r6  \rAÿëÜK\r   kAuA	l!A\n!\r ( "A\nI\r @ Aj!  \rA\nl"\rO\r  Aj"\r   \rK!@@ "\r M"\r \rA|j"( E\r @@ Aç F\r  Aq! AsA A " J A{Jq" j!AA~  j! Aq"\r Aw!@ \r  \rA|j( "E\r A\n!A ! A\np\r @ "Aj!  A\nl"pE\r  As! \r kAuA	l!@ A_qAÆ G\r A !   jAwj"A  A J"  H!A !   j jAwj"A  A J"  H!A! AýÿÿÿAþÿÿÿ  r"J\r  A GjAj!@@ A_q"AÆ G\r   AÿÿÿÿsJ\r A  A J!@   Au"s k­ Ë "kAJ\r @ Aj"A0:    kAH\r  A~j" :  A! AjA-A+ A H:    k" AÿÿÿÿsJ\rA!  j" \nAÿÿÿÿsJ\r  A    \nj" Ì     \nÆ   A0   AsÌ @@@@ AÆ G\r  AjA	r!    K"!@ 5  Ë !@@  F\r   AjM\r@ Aj"A0:    AjK\r   G\r  Aj"A0:       kÆ  Aj" M\r @ E\r   A¥ AÆ   \rO\r AH\r@@ 5  Ë " AjM\r @ Aj"A0:    AjK\r     A	 A	HÆ  Awj! Aj" \rO\r A	J! ! \r @ A H\r  \r Aj \r K! AjA	r! !\r@@ \r5  Ë " G\r  Aj"A0:  @@ \r F\r   AjM\r@ Aj"A0:    AjK\r    AÆ  Aj!  rE\r   A¥ AÆ      k"   JÆ   k! \rAj"\r O\r AJ\r   A0 AjAA Ì      kÆ  !  A0 A	jA	A Ì   A    AÀ sÌ     J!  AtAuA	qj!@ AK\r D      ð?A4 Atk¾ !@ -  A-G\r    ¡ !    ¡!@ (¬"\r \rAu"s k­ Ë " G\r  Aj"A0:   (¬!\r \nAr! A q! A~j" Aj:   AjA-A+ \rA H:   AH AqEq! Aj!\r@ \r" ü"\rA  j-   r:    \r·¡D      0@¢!@ Aj"\r AjkAG\r  D        a q\r  A.:  Aj!\r D        b\r A! Aûÿÿÿ \n  k"jkJ\r   A    j Aj \r Ajk" A~j H  "j"\r Ì     Æ   A0  \r AsÌ    Aj Æ   A0  kA A Ì     Æ   A   \r AÀ sÌ   \r  \rJ! A°j$  .  ( AjAxq"Aj6    )  )Á 9    ½\'# Ak"$ @@@@@  AôK\r @A (¡ "A  AjAøq  AI"Av"v" AqE\r @@  AsAq j"At"A¸¡ j" (À¡ "(" G\r A  A~ wq6¡   A ( ¡ I\r  ( G\r   6   6 Aj!   Ar6  j" (Ar6 A (¡ "M\r@  E\r @@   tA t" A   krqh"At"A¸¡ j" (À¡ " ("G\r A  A~ wq"6¡  A ( ¡ I\r (  G\r  6  6   Ar6   j"  k"Ar6   j 6 @ E\r  AxqA¸¡ j!A (¤¡ !@@ A Avt"q\r A   r6¡  ! ("A ( ¡ I\r  6  6  6  6  Aj! A  6¤¡ A  6¡ A (¡ "	E\r 	hAt(À£ "(Axq k! !@@@ (" \r  (" E\r  (Axq k"   I"!    !  !  A ( ¡ "\nI\r (!@@ ("  F\r  (" \nI\r ( G\r  ( G\r   6   6@@@ ("E\r  Aj! ("E\r Aj!@ ! " Aj!  ("\r   Aj!  ("\r   \nI\r A 6 A ! @ E\r @@  ("At"(À£ G\r  AÀ£ j  6   \rA  	A~ wq6¡   \nI\r@@ ( G\r    6   6  E\r   \nI\r   6@ ("E\r   \nI\r   6   6 ("E\r   \nI\r   6   6@@ AK\r    j" Ar6   j"   (Ar6  Ar6  j" Ar6  j 6 @ E\r  AxqA¸¡ j!A (¤¡ ! @@A Avt" q\r A   r6¡  ! (" \nI\r   6   6   6   6A  6¤¡ A  6¡  Aj! A!  A¿K\r   Aj"Axq!A (¡ "E\r A!@  AôÿÿK\r  A& Avg" kvAq  AtkA>j!A  k!@@@@ At(À£ "\r A ! A !A !  A A Avk AFt!A !@@ (Axq k" O\r  ! ! \r A ! ! !    ("   AvAqj("F   !  At! ! \r @   r\r A !A t" A   kr q" E\r  hAt(À£ !   E\r@  (Axq k" I!@  ("\r   (!   !    ! !  \r  E\r  A (¡  kO\r  A ( ¡ "I\r (!@@ ("  F\r  (" I\r ( G\r  ( G\r   6   6@@@ ("E\r  Aj! ("E\r Aj!@ ! " Aj!  ("\r   Aj!  ("\r   I\r A 6 A ! @ E\r @@  ("At"(À£ G\r  AÀ£ j  6   \rA  A~ wq"6¡   I\r@@ ( G\r    6   6  E\r   I\r   6@ ("E\r   I\r   6   6 ("E\r   I\r   6   6@@ AK\r    j" Ar6   j"   (Ar6  Ar6  j" Ar6  j 6 @ AÿK\r  AøqA¸¡ j! @@A (¡ "A Avt"q\r A   r6¡   !  (" I\r   6  6   6  6A! @ AÿÿÿK\r  A& Avg" kvAq  AtrA>s!    6 B 7  AtAÀ£ j!@@@ A  t"q\r A   r6¡   6   6 A A  Avk  AFt!  ( !@ "(Axq F\r  Av!  At!   Aqj"("\r  Aj"  I\r   6   6  6  6  I\r ("  I\r   6  6 A 6  6   6 Aj! @A (¡ "  I\r A (¤¡ !@@   k"AI\r   j" Ar6   j 6   Ar6   Ar6   j"   (Ar6A !A !A  6¡ A  6¤¡  Aj! @A (¡ " M\r A   k"6¡ A A (¨¡ "  j"6¨¡   Ar6   Ar6  Aj! @@A (è¤ E\r A (ð¤ !A B7ô¤ A B 7ì¤ A  AjApqAØªÕªs6è¤ A A 6ü¤ A A 6Ì¤ A !A !   A/j"j"A  k"q" M\rA ! @A (È¤ "E\r A (À¤ " j" M\r  K\r@@@A - Ì¤ Aq\r @@@@@A (¨¡ "E\r AÐ¤ ! @@   ( "I\r     (jI\r  (" \r A £ "AF\r !@A (ì¤ " Aj" qE\r   k  jA   kqj!  M\r@A (È¤ " E\r A (À¤ " j" M\r   K\r £ "  G\r  k q"£ "  (   (jF\r ! @  AF\r   A0jO\r   kA (ð¤ "jA  kq"£ AF\r  j!  !  !  AG\r AG\rA A (Ì¤ Ar6Ì¤  £ !A £ !  AF\r  AF\r   O\r   k" A(jM\rA A (À¤  j" 6À¤ @  A (Ä¤ M\r A   6Ä¤ @@@@A (¨¡ "E\r AÐ¤ ! @   ( "  ("jF\r  (" \r @@A ( ¡ " E\r    O\rA  6 ¡ A ! A  6Ô¤ A  6Ð¤ A A6°¡ A A (è¤ 6´¡ A A 6Ü¤ @  At" A¸¡ j"6À¡   6Ä¡   Aj" A G\r A  AXj" A  kAq"k"6¡ A   j"6¨¡  Aj Ar6    jA(6A A (ø¤ 6¬¡   O\r   I\r   (Aq\r     j6A  A  kAq" j"6¨¡ A A (¡  j"  k" 6¡  Aj  Ar6   jA(6A A (ø¤ 6¬¡ @ A ( ¡ O\r A  6 ¡   j!AÐ¤ ! @@@  ( " F\r  (" \r   - AqE\rAÐ¤ ! @@@   ( "I\r     (j"I\r  (!  A  AXj" A  kAq"k"6¡ A   j"6¨¡  Aj Ar6    jA(6A A (ø¤ 6¬¡   A\' kAqjAQj"    AjI"A6 A )Ø¤ 7 A )Ð¤ 7A  6Ô¤ A  Aj6Ø¤ A  6Ð¤ A A 6Ü¤  Aj! @  A6  Aj!  Aj!   I\r   F\r   (A~q6   k"Ar6  6 @@ AÿK\r  AøqA¸¡ j! @@A (¡ "A Avt"q\r A   r6¡   !  ("A ( ¡ I\r   6  6A!A!A! @ AÿÿÿK\r  A& Avg" kvAq  AtrA>s!    6 B 7  AtAÀ£ j!@@@A (¡ "A  t"q\r A   r6¡   6   6 A A  Avk  AFt!  ( !@ "(Axq F\r  Av!  At!   Aqj"("\r  Aj" A ( ¡ I\r   6   6A!A! ! !  A ( ¡ "I\r ("  I\r   6  6   6A ! A!A!  j 6   j  6 A (¡ "  M\r A    k"6¡ A A (¨¡ "  j"6¨¡   Ar6   Ar6  Aj!  A06 A ! ¤     6     ( j6   Ò !  Aj$   \n  A   kAqj"Aj Ar6  A  kAqj"  j"k! @@@ A (¨¡ G\r A  6¨¡ A A (¡   j"6¡   Ar6@ A (¤¡ G\r A  6¤¡ A A (¡   j"6¡   Ar6  j 6 @ ("AqAG\r  (!@@ AÿK\r @ (" AøqA¸¡ j"F\r  A ( ¡ I\r ( G\r@  G\r A A (¡ A~ Avwq6¡ @  F\r  A ( ¡ I\r ( G\r  6  6 (!@@  F\r  ("A ( ¡ I\r ( G\r ( G\r  6  6@@@ ("E\r  Aj! ("E\r Aj!@ !	 "Aj! ("\r  Aj! ("\r  	A ( ¡ I\r 	A 6 A ! E\r @@  ("At"(À£ G\r  AÀ£ j 6  \rA A (¡ A~ wq6¡  A ( ¡ I\r@@ ( G\r   6  6 E\r A ( ¡ "I\r  6@ ("E\r   I\r  6  6 ("E\r   I\r  6  6 Axq"  j!   j"(!  A~q6   Ar6   j  6 @  AÿK\r   AøqA¸¡ j!@@A (¡ "A  Avt" q\r A    r6¡  !  (" A ( ¡ I\r  6   6  6   6A!@  AÿÿÿK\r   A&  Avg"kvAq AtrA>s!  6 B 7 AtAÀ£ j!@@@A (¡ "A t"q\r A   r6¡   6   6  A A Avk AFt! ( !@ "(Axq  F\r Av! At!  Aqj"("\r  Aj"A ( ¡ I\r  6   6  6  6 A ( ¡ " I\r ("  I\r  6  6 A 6  6  6 Aj¤  Ä\n@@  E\r   Axj"A ( ¡ "I\r  A|j( "AqAF\r  Axq" j!@ Aq\r  AqE\r  ( "k" I\r   j! @ A (¤¡ F\r  (!@ AÿK\r @ (" AøqA¸¡ j"F\r   I\r ( G\r@  G\r A A (¡ A~ Avwq6¡ @  F\r   I\r ( G\r  6  6 (!@@  F\r  (" I\r ( G\r ( G\r  6  6@@@ ("E\r  Aj! ("E\r Aj!@ ! "Aj! ("\r  Aj! ("\r   I\r A 6 A ! E\r@@  ("At"(À£ G\r  AÀ£ j 6  \rA A (¡ A~ wq6¡   I\r@@ ( G\r   6  6 E\r  I\r  6@ ("E\r   I\r  6  6 ("E\r  I\r  6  6 ("AqAG\r A   6¡   A~q6   Ar6   6   O\r ("AqE\r@@ Aq\r @ A (¨¡ G\r A  6¨¡ A A (¡   j" 6¡    Ar6 A (¤¡ G\rA A 6¡ A A 6¤¡ @ A (¤¡ "	G\r A  6¤¡ A A (¡   j" 6¡    Ar6   j  6  (!@@ AÿK\r @ (" AøqA¸¡ j"F\r   I\r ( G\r@  G\r A A (¡ A~ Avwq6¡ @  F\r   I\r ( G\r  6  6 (!\n@@  F\r  (" I\r ( G\r ( G\r  6  6@@@ ("E\r  Aj! ("E\r Aj!@ ! "Aj! ("\r  Aj! ("\r   I\r A 6 A ! \nE\r @@  ("At"(À£ G\r  AÀ£ j 6  \rA A (¡ A~ wq6¡  \n I\r@@ \n( G\r  \n 6 \n 6 E\r  I\r  \n6@ ("E\r   I\r  6  6 ("E\r   I\r  6  6  Axq  j" Ar6   j  6   	G\rA   6¡   A~q6   Ar6   j  6 @  AÿK\r   AøqA¸¡ j!@@A (¡ "A  Avt" q\r A    r6¡  !  ("  I\r  6   6  6   6A!@  AÿÿÿK\r   A&  Avg"kvAq AtrA>s!  6 B 7 AtAÀ£ j!@@@@A (¡ "A t"q\r A   r6¡   6 A! A!  A A Avk AFt! ( !@ "(Axq  F\r Av! At!  Aqj"("\r  Aj"  I\r   6 A! A! ! ! !  I\r (" I\r  6  6A !A! A!  j 6   6   j 6 A A (°¡ Aj"A 6°¡ ¤  ±A!@@  A  AK" Ajq\r  ! @ " At!   I\r @ A@  kI\r  A06 A @A AjAxq AI"  jAjÑ "\r A  Axj!@@  Aj q\r  !  A|j"( "Axq   jAjA   kqAxj"A     kAKj"  k"k!@ Aq\r  ( !   6    j6      (AqrAr6   j" (Ar6   ( AqrAr6   j" (Ar6  Ö @  ("AqE\r  Axq" AjM\r     AqrAr6   j"  k"Ar6   j" (Ar6  Ö   Ajx@@@ AG\r  Ñ !A! Aq\r Av"E\r iAK\r@ A@ kM\r A0 A AK Ô !@ \r A0   6 A ! ø	   j!@@@@  ("AqE\r A ( ¡ ! AqE\r    ( "k" A ( ¡ "I\r  j!@  A (¤¡ F\r   (!@ AÿK\r @  (" AøqA¸¡ j"F\r   I\r (  G\r@  G\r A A (¡ A~ Avwq6¡ @  F\r   I\r (  G\r  6  6  (!@@   F\r   (" I\r (  G\r (  G\r  6  6@@@  ("E\r   Aj!  ("E\r  Aj!@ ! "Aj! ("\r  Aj! ("\r   I\r A 6 A ! E\r@@    ("At"(À£ G\r  AÀ£ j 6  \rA A (¡ A~ wq6¡   I\r@@ (  G\r   6  6 E\r  I\r  6@  ("E\r   I\r  6  6  ("E\r  I\r  6  6 ("AqAG\r A  6¡   A~q6   Ar6  6   I\r@@ ("Aq\r @ A (¨¡ G\r A   6¨¡ A A (¡  j"6¡    Ar6  A (¤¡ G\rA A 6¡ A A 6¤¡ @ A (¤¡ "	G\r A   6¤¡ A A (¡  j"6¡    Ar6   j 6  (!@@ AÿK\r @ (" AøqA¸¡ j"F\r   I\r ( G\r@  G\r A A (¡ A~ Avwq6¡ @  F\r   I\r ( G\r  6  6 (!\n@@  F\r  (" I\r ( G\r ( G\r  6  6@@@ ("E\r  Aj! ("E\r Aj!@ ! "Aj! ("\r  Aj! ("\r   I\r A 6 A ! \nE\r @@  ("At"(À£ G\r  AÀ£ j 6  \rA A (¡ A~ wq6¡  \n I\r@@ \n( G\r  \n 6 \n 6 E\r  I\r  \n6@ ("E\r   I\r  6  6 ("E\r   I\r  6  6   Axq j"Ar6   j 6    	G\rA  6¡   A~q6   Ar6   j 6 @ AÿK\r  AøqA¸¡ j!@@A (¡ "A Avt"q\r A   r6¡  ! (" I\r   6   6   6   6A!@ AÿÿÿK\r  A& Avg"kvAq AtrA>s!   6  B 7 AtAÀ£ j!@@@A (¡ "A t"q\r A   r6¡    6    6 A A Avk AFt! ( !@ "(Axq F\r Av! At!  Aqj"("\r  Aj" I\r   6    6    6    6  I\r (" I\r   6   6  A 6   6   6¤  @  \r A !@A ( E\r A ( × !@A (è E\r A (è ×  r!@· ( " E\r @@  (  (F\r   ×  r!  (8" \r ¸  @  (  (F\r   A A   ($    (\r A@  ("  ("F\r     k¬A  ((    A 6  B 7  B 7A : @  , AJ\r   (   (Aÿÿÿÿqê    (6   ) 7 x# Ak"$ @ A÷ÿÿÿO\r @@ A\nK\r    :  Aj   Ú    (6   )7   ( !  Aj$   Û        Ý  A Ü  +# Ak"$    6 A®    2 AxqAj"ç !   Axr6   6   6  A  B  A³# Ak"$   : @@  ("\r @  ¹ E\r A!  (!@  (" F\r   (P Aÿq"F\r    Aj6  :  @   AjA  ($  AF\r A! - ! Aj$  Y -  !@  -  "E\r   AÿqG\r @ - !  - "E\r Aj!  Aj!   AÿqF\r   Aÿqk#         ä     k j6Ñ# A k"$     jå AxqAj"ç !  (     , A H!@ E\r  E\r    ü\n  @   j"	F\r   	k"E\r   j j  j j ü\n   A6  6  Axr"6  6  )7   AjØ  A j$ R@ A÷ÿÿÿI\r Û  Aöÿÿÿ   (AÿÿÿÿqAjA\n  , A H" At"  K  AóÿÿÿKT# Ak"$ A !@  Aq\r    p\r  Aj   Õ ! A  (  ! Aj$   @  è " \r ð    >  A  AK!@@ Ñ "\r " E\r      \n   Ó \n   é  @   ì "\r ð   L A AK!  A  AK! @@   í "\r "E\r     $      jAjA   kq"  Kæ \n   Ó     î  A¦ A   S  "A\rjç "A 6  6  6  Aj!@ Aj"E\r    ü\n     6       AÔ Aj6   Aj ñ   EA® !@  AK\r @@  \r A !   At/° " E\r  Aä j!      ó *    Ù ! @ E\r     ü\n     jA :  C# A k"$   (6  )7   AjØ  A j$   @@@@  , "A H\r A\n! A\nF\r   AjAÿ q:   ("  (AÿÿÿÿqAj"G\r   A  A A ã  !   Aj6  ( !    j" A :    :  %    Ù ! @ Aj"E\r     ü\n  2# Ak"$   6   6 Að        û {@@ (L"A H\r  E\r Aÿÿÿÿq² (G\r@  Aÿq" (PF\r  (" (F\r   Aj6   :     á    ü @ AÌ j"ý E\r  à @@  Aÿq" (PF\r  (" (F\r   Aj6   :    á !@ þ AqE\r  ÿ      ( "Aÿÿÿÿ 6    ( !  A 6  \r   A´ ]# Ak"$   6A (Ì "   Í @     jAj-  A\nF\r A\n ú ¤  W# Ak"$ A¿ AAA (Ì "Ã   6    Í A\n ú ¤   A (­    AÐ jÑ AÐ j\n          Aê     Aê 3 @ \r   ( (F@   G\r A  ( (â E# AÐ k"$ @@@  ( (G\r A!A ! A A° A  "E\r  ( "E\r AjA A8ü  A: K A6    6  6 A6D  Aj A ( (  @ (,"AG\r   ($6  AF! AÐ j$   A 6 Aæ6 A¼ 6 A    ø# AÀ k"$     ( "Axj( "j!@@ A|j( "( (G\r A !@ A H\r  A  A  kF! A~F\r B 7  6  6   6  6 B 7 B 7$ B 7, A 6< B74  Aj  AA  ( (   A  (AF!@ A H\r    k" H\r  B 7  6  6  6  6 B 7 B 7$ B 7, A 6< B74  Aj  AA  ( (   (\r B 7  6  6   6  6 B 7 B 7$ B 7, B 7 3 A 6< A: ;  Aj AA  ( (  A !@@ ((  (A  ($AFA  ( AFA  (,AF!@ (AF\r @ (,E\r A !@ ( AF\r A !A ! ($AG\r (! AÀ j$  w@ ($"\r   6  6 A6$  (86@@ ( (8G\r  ( G\r  (AG\r  6 A: 6 A6  Aj6$# @  ( ((G\r      D @  ( ((G\r        ("      ( (    A: 5@  (G\r  A: 4@@ ("\r  A6$  6  6 AG\r (0AF\r@  G\r @ ("AG\r   6 ! (0AG\r AF\r  ($Aj6$ A: 6ª @@   (  E\r   (G\r (AF\r  6@   (   E\r @@  (F\r   (G\r AG\r A6   6 @ (,AF\r  A ;4  ("    A   ( (  @ - 5AG\r  A6, - 4E\r A6,  6  ((Aj6( ($AG\r (AG\r A: 6  ("       ( (  ± @@   (  E\r   (G\r (AF\r  6   (   E\r @@  (F\r   (G\r AG\r A6   6  6   ((Aj6(@ ($AG\r  (AG\r  A: 6 A6,L @   (  E\r         ("        ( (  \' @   (  E\r             Aä Aj6         Aê  A $   AÔ Aj6   Aj    4  ( "A|j" ( Aj"6 @ AJ\r  Atjé         Aê    (      Aê    \n   $ #   kApq"$   # & @A (­ \r A  6­ A   6­  AÍ-+   0X0x -0X+0X 0X-0x+0x 0x %s:%d: %s vector Unknown error /emsdk/emscripten/system/lib/libcxxabi/src/private_typeinfo.cpp nan bad_array_new_length basic_string inf bad_alloc was thrown in -fno-exceptions mode clock_gettime(CLOCK_MONOTONIC) failed NAN INF catching a class without an object? . (null) length_error was thrown in -fno-exceptions mode with message "%s" system_error was thrown in -fno-exceptions mode with error %i and message "%s" libc++abi:   X             	             \n\n\n  	  	                               \r \r   	   	                                               	                                                  	                                                   	                                              	                                                      	                                                   	         0123456789ABCDEF   N ë§~ uú ¹,ý·z¼ ú¢ =I×  *_·úXÙ+Ê½áÍÜ@x }gaì å\nÔ Ì>Ov¯  D ® ®` úw!ë+ `A ©£nN                                                        *                    \'9H                                  8R`S  Ê»  Ò  é	>Yi~Success Illegal byte sequence Domain error Result not representable Not a tty Permission denied Operation not permitted No such file or directory No such process File exists Value too large for defined data type No space left on device Out of memory Resource busy Interrupted system call Resource temporarily unavailable Invalid seek Cross-device link Read-only file system Directory not empty Connection reset by peer Operation timed out Connection refused Host is down Host is unreachable Address in use Broken pipe I/O error No such device or address Block device required No such device Not a directory Is a directory Text file busy Exec format error Invalid argument Argument list too long Symbolic link loop Filename too long Too many open files in system No file descriptors available Bad file descriptor No child process Bad address File too large Too many links No locks available Resource deadlock would occur State not recoverable Owner died Operation canceled Function not implemented No message of desired type Identifier removed Device not a stream No data available Device timeout Out of streams resources Link has been severed Protocol error Bad message File descriptor in bad state Not a socket Destination address required Message too large Protocol wrong type for socket Protocol not available Protocol not supported Socket type not supported Not supported Protocol family not supported Address family not supported by protocol Address not available Network is down Network unreachable Connection reset by network Connection aborted No buffer space available Socket is connected Socket not connected Cannot send after socket shutdown Operation already in progress Operation in progress Stale file handle Data consistency error Resource not available Remote I/O error Quota exceeded No medium found Wrong medium type Multihop attempted Required key not available Key has expired Key has been revoked Key was rejected by service   \r  8 N10__cxxabiv116__shim_type_infoE    \r ¼  N10__cxxabiv117__class_type_infoE       °       \r                      0\r       \r                  \r <\r ° N10__cxxabiv120__si_class_type_infoE        ¬\r          è \r St9exception    \r \r x\r St9bad_alloc    \r ¸\r \r St20bad_array_new_length        è\r          \r ô\r x\r St11logic_error               \r $ è\r St12length_error    è @ St9type_info  AÐ¼                                              ¸                            ÿÿÿÿÿÿÿÿ                                                            X     x                	                          \n                              ÿÿÿÿ\n                                                               ø  target_features+bulk-memory+bulk-memory-opt+call-indirect-overlong+\nmultivalue+mutable-globals+nontrapping-fptoint+reference-types+sign-ext', 44435);
}

function getBinarySync(file) {
  return file;
}

async function getWasmBinary(binaryFile) {

  // Otherwise, getBinarySync should be able to get it synchronously
  return getBinarySync(binaryFile);
}

async function instantiateArrayBuffer(binaryFile, imports) {
  try {
    var binary = await getWasmBinary(binaryFile);
    var instance = await WebAssembly.instantiate(binary, imports);
    return instance;
  } catch (reason) {
    err(`failed to asynchronously prepare wasm: ${reason}`);

    abort(reason);
  }
}

async function instantiateAsync(binary, binaryFile, imports) {
  return instantiateArrayBuffer(binaryFile, imports);
}

function getWasmImports() {
  // prepare imports
  var imports = {
    'env': wasmImports,
    'wasi_snapshot_preview1': wasmImports,
  };
  return imports;
}

// Create the wasm instance.
// Receives the wasm imports, returns the exports.
async function createWasm() {
  // Load the wasm module and create an instance of using native support in the JS engine.
  // handle a generated wasm instance, receiving its exports and
  // performing other necessary setup
  function receiveInstance(instance) {
    wasmExports = instance.exports;

    assignWasmExports(wasmExports);

    updateMemoryViews();

    return wasmExports;
  }

  // Async compilation can be confusing when an error on the page overwrites Module
  // (for example, if the order of elements is wrong, and the one defining Module is
  // later), so we save Module and check it later.
  var trueModule = Module;

  var info = getWasmImports();

  // User shell pages can write their own Module.instantiateWasm = function(imports, successCallback) callback
  // to manually instantiate the Wasm module themselves. This allows pages to
  // run the instantiation parallel to any other async startup actions they are
  // performing.
  // Also pthreads and wasm workers initialize the wasm instance through this
  // path.
  var instantiateWasm = Module['instantiateWasm'];
  if (instantiateWasm) {
    return new Promise((resolve) => {
      try {
        instantiateWasm(info, (inst, mod) => {
          wasmModule = mod;
          resolve(receiveInstance(inst));
        });
      } catch(e) {
        err(`Module.instantiateWasm callback failed with error: ${e}`);
        throw e;
      }
    });
  }

  wasmBinaryFile ??= findWasmBinary();
  var result = await instantiateAsync(wasmBinary, wasmBinaryFile, info);
  assert(Module === trueModule, 'the Module object should not be replaced during async compilation - perhaps the order of HTML elements is wrong?');
  trueModule = null;
  wasmModule = result.module;
  return receiveInstance(result.instance);
}

// end include: preamble.js

// Begin JS library code

  class ExitStatus {
      name = 'ExitStatus';
      constructor(status) {
        this.message = `Program terminated with exit(${status})`;
        this.status = status;
      }
    }
  /** @type {!Int32Array} */
  var HEAP32;
  /** @type {!Int8Array} */
  var HEAP8;
  /** @type {!Uint32Array} */
  var HEAPU32;
  var callRuntimeCallbacks = (callbacks) => {
      while (callbacks.length > 0) {
        // Pass the module as the first argument.
        callbacks.shift()(Module);
      }
    };
  var onPostRuns = [];
  var addOnPostRun = (cb) => onPostRuns.push(cb);
  var onPreRuns = [];
  var addOnPreRun = (cb) => onPreRuns.push(cb);

  var noExitRuntime = true;
  function ptrToString(ptr) {
      assert(typeof ptr === 'number', `ptrToString expects a number, got ${typeof ptr}`);
      // Convert to 32-bit unsigned value
      ptr >>>= 0;
      return '0x' + ptr.toString(16).padStart(8, '0');
    }
  var stackRestore = (val) => __emscripten_stack_restore(val);
  var stackSave = () => _emscripten_stack_get_current();
  var warnOnce = (text) => {
      warnOnce.shown ||= {};
      if (!warnOnce.shown[text]) {
        warnOnce.shown[text] = 1;
        err(text);
      }
    };

  class ExceptionInfo {
      // excPtr - Thrown object pointer to wrap. Metadata pointer is calculated from it.
      constructor(excPtr) {
        this.excPtr = excPtr;
        this.ptr = excPtr - 24;
      }
  
      set_type(type) {
        HEAPU32[(((this.ptr)+(4))>>2)] = type;
      }
  
      get_type() {
        return HEAPU32[(((this.ptr)+(4))>>2)];
      }
  
      set_destructor(destructor) {
        HEAPU32[(((this.ptr)+(8))>>2)] = destructor;
      }
  
      get_destructor() {
        return HEAPU32[(((this.ptr)+(8))>>2)];
      }
  
      set_caught(caught) {
        caught = caught ? 1 : 0;
        HEAP8[(this.ptr)+(12)] = caught;
      }
  
      get_caught() {
        return HEAP8[(this.ptr)+(12)] != 0;
      }
  
      set_rethrown(rethrown) {
        rethrown = rethrown ? 1 : 0;
        HEAP8[(this.ptr)+(13)] = rethrown;
      }
  
      get_rethrown() {
        return HEAP8[(this.ptr)+(13)] != 0;
      }
  
      // Initialize native structure fields. Should be called once after allocated.
      init(type, destructor) {
        this.set_adjusted_ptr(0);
        this.set_type(type);
        this.set_destructor(destructor);
      }
  
      set_adjusted_ptr(adjustedPtr) {
        HEAPU32[(((this.ptr)+(16))>>2)] = adjustedPtr;
      }
  
      get_adjusted_ptr() {
        return HEAPU32[(((this.ptr)+(16))>>2)];
      }
    }
  var uncaughtExceptionCount = 0;
  var __Unwind_RaiseException = (ex) => {
      assert(false, 'Exception thrown, but exception catching is not enabled. Compile with -sNO_DISABLE_EXCEPTION_CATCHING or -sEXCEPTION_CATCHING_ALLOWED=[..] to catch.');
    };
  var ___cxa_throw = (ptr, type, destructor) => {
      var info = new ExceptionInfo(ptr);
      // Initialize ExceptionInfo content after it was allocated in __cxa_allocate_exception.
      info.init(type, destructor);
      uncaughtExceptionCount++;
      __Unwind_RaiseException(ptr);
    };
  var __abort_js = () =>
      abort('native code called abort()');
  const EINVAL = 28;
  const ENOSYS = 52;
  /** not-@type {!BigInt64Array} */
  var HEAP64;
  const __WASI_CLOCKID_REALTIME = 0;
  const INT53_MAX = 9007199254740992;
  const INT53_MIN = -9007199254740992;
  var bigintToI53Checked = (num) => (num < INT53_MIN || num > INT53_MAX) ? NaN : Number(num);
  const __WASI_CLOCKID_THREAD_CPUTIME_ID = 3;
  var checkWasiClock = (clock_id) => clock_id >= __WASI_CLOCKID_REALTIME && clock_id <= __WASI_CLOCKID_THREAD_CPUTIME_ID;
  const nowIsMonotonic = 1;
  var _emscripten_date_now = () => Date.now();
  var _emscripten_get_now = () => performance.now();
  function _clock_time_get(clk_id, ignored_precision, ptime) {
    ignored_precision = bigintToI53Checked(ignored_precision);
  
  
      if (!checkWasiClock(clk_id)) {
        return EINVAL;
      }
      var now;
      // all wasi clocks but realtime are monotonic
      if (clk_id === __WASI_CLOCKID_REALTIME) {
        now = _emscripten_date_now();
      } else if (nowIsMonotonic) {
        now = _emscripten_get_now();
      } else {
        return ENOSYS;
      }
      // "now" is in ms, and wasi times are in ns.
      var nsec = Math.round(now * 1_000_000);
      HEAP64[((ptime)>>3)] = BigInt(nsec);
      return 0;
    ;
  }
  /** @type {!Uint8Array} */
  var HEAPU8;
  var alignMemory = (size, alignment) => {
      assert(alignment, 'alignment argument is required');
      return Math.ceil(size / alignment) * alignment;
    };
  var getHeapMax = () =>
      // Stay one Wasm page short of 4GB: while e.g. Chrome is able to allocate
      // full 4GB Wasm memories, the size will wrap back to 0 bytes in Wasm side
      // for any code that deals with heap sizes, which would require special
      // casing all heap size related code to treat 0 specially.
      2147483648;
  var growMemory = (size) => {
      var oldHeapSize = wasmMemory.buffer.byteLength;
      var pages = ((size - oldHeapSize + 65535) / 65536) | 0;
      try {
        // round size grow request up to wasm page size (fixed 64KB per spec)
        wasmMemory.grow(pages); // .grow() takes a delta compared to the previous size
        updateMemoryViews();
        return 1 /*success*/;
      } catch(e) {
        err(`growMemory: Attempted to grow heap from ${oldHeapSize} bytes to ${size} bytes, but got error: ${e}`);
      }
      // implicit 0 return to save code size (caller will cast 'undefined' into 0
      // anyhow)
    };
  var _emscripten_resize_heap = (requestedSize) => {
      var oldSize = HEAPU8.length;
      // With CAN_ADDRESS_2GB or MEMORY64, pointers are already unsigned.
      requestedSize >>>= 0;
      // With multithreaded builds, races can happen (another thread might increase the size
      // in between), so return a failure, and let the caller retry.
      assert(requestedSize > oldSize);
  
      // Memory resize rules:
      // 1.  Always increase heap size to at least the requested size, rounded up
      //     to next page multiple.
      // 2a. If MEMORY_GROWTH_LINEAR_STEP == -1, excessively resize the heap
      //     geometrically: increase the heap size according to
      //     MEMORY_GROWTH_GEOMETRIC_STEP factor (default +20%), At most
      //     overreserve by MEMORY_GROWTH_GEOMETRIC_CAP bytes (default 96MB).
      // 2b. If MEMORY_GROWTH_LINEAR_STEP != -1, excessively resize the heap
      //     linearly: increase the heap size by at least
      //     MEMORY_GROWTH_LINEAR_STEP bytes.
      // 3.  Max size for the heap is capped at 2048MB-WASM_PAGE_SIZE, or by
      //     MAXIMUM_MEMORY, or by ASAN limit, depending on which is smallest
      // 4.  If we were unable to allocate as much memory, it may be due to
      //     over-eager decision to excessively reserve due to (3) above.
      //     Hence if an allocation fails, cut down on the amount of excess
      //     growth, in an attempt to succeed to perform a smaller allocation.
  
      // A limit is set for how much we can grow. We should not exceed that
      // (the wasm binary specifies it, so if we tried, we'd fail anyhow).
      var maxHeapSize = getHeapMax();
      if (requestedSize > maxHeapSize) {
        err(`Cannot enlarge memory, requested ${requestedSize} bytes, but the limit is ${maxHeapSize} bytes!`);
        return false;
      }
  
      // Loop through potential heap size increases. If we attempt a too eager
      // reservation that fails, cut down on the attempted size and reserve a
      // smaller bump instead. (max 3 times, chosen somewhat arbitrarily)
      for (var cutDown = 1; cutDown <= 4; cutDown *= 2) {
        var overGrownHeapSize = oldSize * (1 + 0.2 / cutDown); // ensure geometric growth
        // but limit overreserving (default to capping at +96MB overgrowth at most)
        overGrownHeapSize = Math.min(overGrownHeapSize, requestedSize + 100663296 );
  
        var newSize = Math.min(maxHeapSize, alignMemory(Math.max(requestedSize, overGrownHeapSize), 65536));
  
        var replacement = growMemory(newSize);
        if (replacement) {
  
          return true;
        }
      }
      err(`Failed to grow the heap from ${oldSize} bytes to ${newSize} bytes, not enough memory!`);
      return false;
    };
  var _fd_close = (fd) => {
      abort('fd_close called without SYSCALLS_REQUIRE_FILESYSTEM');
    };
  const ESPIPE = 70;
  function _fd_seek(fd, offset, whence, newOffset) {
    offset = bigintToI53Checked(offset);
  
  
      return ESPIPE;
    ;
  }
  var UTF8Decoder = globalThis.TextDecoder && new TextDecoder();
  
    /**
   * heapOrArray is either a regular array, or a JavaScript typed array view.
   * @param {number} idx
   * @param {number=} maxBytesToRead
   * @param {boolean=} ignoreNul
   * @return {number}
   */
  var findStringEnd = (heapOrArray, idx, maxBytesToRead, ignoreNul) => {
      var maxIdx = idx + maxBytesToRead;
      if (ignoreNul) return maxIdx;
      // TextDecoder needs to know the byte length in advance, it doesn't stop on
      // null terminator by itself.
      // As a tiny code save trick, compare idx against maxIdx using a negation,
      // so that maxBytesToRead=undefined/NaN means Infinity.
      while (heapOrArray[idx] && !(idx >= maxIdx)) ++idx;
      return idx;
    };
  
    /**
   * Given a pointer 'idx' to a null-terminated UTF8-encoded string in the given
   * array that contains uint8 values, returns a copy of that string as a
   * Javascript String object.
   * heapOrArray is either a regular array, or a JavaScript typed array view.
   * @param {number=} idx
   * @param {number=} maxBytesToRead
   * @param {boolean=} ignoreNul - If true, the function will not stop on a NUL character.
   * @return {string}
   */
  var UTF8ArrayToString = (heapOrArray, idx = 0, maxBytesToRead, ignoreNul) => {
  
      var endPtr = findStringEnd(heapOrArray, idx, maxBytesToRead, ignoreNul);
  
      // When using conditional TextDecoder, skip it for short strings as the overhead of the native call is not worth it.
      if (endPtr - idx > 16 && heapOrArray.buffer && UTF8Decoder) {
        return UTF8Decoder.decode(heapOrArray.subarray(idx, endPtr));
      }
      var str = '';
      while (idx < endPtr) {
        // For UTF8 byte structure, see:
        // http://en.wikipedia.org/wiki/UTF-8#Description
        // https://www.ietf.org/rfc/rfc2279.txt
        // https://tools.ietf.org/html/rfc3629
        var u0 = heapOrArray[idx++];
        if (!(u0 & 0x80)) { str += String.fromCharCode(u0); continue; }
        var u1 = heapOrArray[idx++] & 63;
        if ((u0 & 0xE0) == 0xC0) { str += String.fromCharCode(((u0 & 31) << 6) | u1); continue; }
        var u2 = heapOrArray[idx++] & 63;
        if ((u0 & 0xF0) == 0xE0) {
          u0 = ((u0 & 15) << 12) | (u1 << 6) | u2;
        } else {
          if ((u0 & 0xF8) != 0xF0) warnOnce(`Invalid UTF-8 leading byte ${ptrToString(u0)} encountered when deserializing a UTF-8 string in wasm memory to a JS string!`);
          u0 = ((u0 & 7) << 18) | (u1 << 12) | (u2 << 6) | (heapOrArray[idx++] & 63);
        }
  
        if (u0 < 0x10000) {
          str += String.fromCharCode(u0);
        } else {
          var ch = u0 - 0x10000;
          str += String.fromCharCode(0xD800 | (ch >> 10), 0xDC00 | (ch & 0x3FF));
        }
      }
      return str;
    };
  var printCharBuffers = [null,[],[]];
  var printChar = (stream, curr) => {
      var buffer = printCharBuffers[stream];
      assert(buffer);
      if (!curr || curr === 10) {
        (stream === 1 ? out : err)(UTF8ArrayToString(buffer));
        buffer.length = 0;
      } else {
        buffer.push(curr);
      }
    };
  var flush_NO_FILESYSTEM = () => {
      // flush anything remaining in the buffers during shutdown
      _fflush(0);
      if (printCharBuffers[1].length) printChar(1, 10);
      if (printCharBuffers[2].length) printChar(2, 10);
    };
  var _fd_write = (fd, iov, iovcnt, pnum) => {
      // hack to support printf in SYSCALLS_REQUIRE_FILESYSTEM=0
      var num = 0;
      for (var i = 0; i < iovcnt; i++) {
        var ptr = HEAPU32[((iov)>>2)];
        var len = HEAPU32[(((iov)+(4))>>2)];
        iov += 8;
        for (var j = 0; j < len; j++) {
          printChar(fd, HEAPU8[ptr+j]);
        }
        num += len;
      }
      HEAPU32[((pnum)>>2)] = num;
      return 0;
    };
  var UTF8ToString_cache = {
  };
  
    /**
   * Given a pointer 'ptr' to a null-terminated UTF8-encoded string in the
   * emscripten HEAP, returns a copy of that string as a Javascript String object.
   *
   * @param {number} ptr
   * @param {number=} maxBytesToRead - An optional length that specifies the
   *   maximum number of bytes to read. You can omit this parameter to scan the
   *   string until the first 0 byte. If maxBytesToRead is passed, and the string
   *   at [ptr, ptr+maxBytesToReadr[ contains a null byte in the middle, then the
   *   string will cut short at that byte index.
   * @param {boolean=} ignoreNul - If true, the function will not stop on a NUL character.
   * @return {string}
   */
  var UTF8ToString = (ptr, maxBytesToRead, ignoreNul) => {
      assert(typeof ptr === 'number', `UTF8ToString expects a number (got ${typeof ptr})`);
  
      // Only cache full string reads (when maxBytesToRead is omitted).
      // We use `== null` here since its shorter than `=== undefined`
      var useCache = maxBytesToRead == null && ptr >= 16777216 && ptr < 16780877;
      if (useCache) {
        var rtn = UTF8ToString_cache[ptr];
        if (rtn != null) {
          return rtn;
        }
      }
  
      var rtn = ptr ? UTF8ArrayToString(HEAPU8, ptr, maxBytesToRead, ignoreNul) : '';
  
      if (useCache) {
        UTF8ToString_cache[ptr] = rtn;
      }
  
      return rtn;
    };
  var getCFunc = (ident) => {
      var func = Module['_' + ident]; // closure exported function
      assert(func, `Cannot call unknown function ${ident}, make sure it is exported`);
      return func;
    };
  var stackAlloc = (sz) => __emscripten_stack_alloc(sz);
  var lengthBytesUTF8 = (str) => {
      var len = 0;
      for (var i = 0; i < str.length; ++i) {
        var u = str.codePointAt(i);
        if (u <= 0x7F) {
          len++;
        } else if (u <= 0x7FF) {
          len += 2;
        } else if (u <= 0xFFFF) {
          len += 3;
        } else {
          len += 4;
          // Gotcha: if codePoint is over 0xFFFF, it is represented as a surrogate pair in UTF-16.
          // We need to manually skip over the second code unit for correct iteration.
          i++;
        }
      }
      return len;
    };
  var stringToUTF8Array = (str, heap, outIdx, maxBytesToWrite) => {
      assert(typeof str === 'string', `stringToUTF8Array expects a string (got ${typeof str})`);
      // Parameter maxBytesToWrite is not optional. Negative values, 0, null,
      // undefined and false each don't write out any bytes.
      if (!(maxBytesToWrite > 0))
        return 0;
  
      var startIdx = outIdx;
      var endIdx = outIdx + maxBytesToWrite - 1; // -1 for string null terminator.
      for (var i = 0; i < str.length; ++i) {
        // For UTF8 byte structure, see http://en.wikipedia.org/wiki/UTF-8#Description
        // and https://www.ietf.org/rfc/rfc2279.txt
        // and https://tools.ietf.org/html/rfc3629
        var u = str.codePointAt(i);
        if (u <= 0x7F) {
          if (outIdx >= endIdx) break;
          heap[outIdx++] = u;
        } else if (u <= 0x7FF) {
          if (outIdx + 1 >= endIdx) break;
          heap[outIdx++] = 0xC0 | (u >> 6);
          heap[outIdx++] = 0x80 | (u & 63);
        } else if (u <= 0xFFFF) {
          if (outIdx + 2 >= endIdx) break;
          heap[outIdx++] = 0xE0 | (u >> 12);
          heap[outIdx++] = 0x80 | ((u >> 6) & 63);
          heap[outIdx++] = 0x80 | (u & 63);
        } else {
          if (outIdx + 3 >= endIdx) break;
          if (u > 0x10FFFF) warnOnce(`Invalid Unicode code point ${ptrToString(u)} encountered when serializing a JS string to a UTF-8 string in wasm memory! (Valid unicode code points should be in range 0-0x10FFFF).`);
          heap[outIdx++] = 0xF0 | (u >> 18);
          heap[outIdx++] = 0x80 | ((u >> 12) & 63);
          heap[outIdx++] = 0x80 | ((u >> 6) & 63);
          heap[outIdx++] = 0x80 | (u & 63);
          // Gotcha: if codePoint is over 0xFFFF, it is represented as a surrogate pair in UTF-16.
          // We need to manually skip over the second code unit for correct iteration.
          i++;
        }
      }
      // Null-terminate the pointer to the buffer.
      heap[outIdx] = 0;
      return outIdx - startIdx;
    };
  var stringToUTF8 = (str, outPtr, maxBytesToWrite) => {
      assert(typeof maxBytesToWrite === 'number', 'stringToUTF8 requires a third parameter that specifies the length of the output buffer');
      return stringToUTF8Array(str, HEAPU8, outPtr, maxBytesToWrite);
    };
  var stringToUTF8OnStack = (str) => {
      var size = lengthBytesUTF8(str) + 1;
      var ret = stackAlloc(size);
      stringToUTF8(str, ret, size);
      return ret;
    };
  var writeArrayToMemory = (array, buffer) => {
      assert(array.length >= 0, 'writeArrayToMemory array must have a length (should be an array or typed array)')
      HEAP8.set(array, buffer);
    };
  
    /**
   * @param {string|null=} returnType
   * @param {Array=} argTypes
   * @param {Array=} args
   * @param {Object=} opts
   */
  var ccall = (ident, returnType, argTypes, args, opts) => {
      // For fast lookup of conversion functions
      var toC = {
        'string': (str) => {
          var ret = 0;
          if (str !== null && str !== undefined && str !== 0) { // null string
            ret = stringToUTF8OnStack(str);
          }
          return ret;
        },
        'array': (arr) => {
          var ret = stackAlloc(arr.length);
          writeArrayToMemory(arr, ret);
          return ret;
        }
      };
  
      function convertReturnValue(ret) {
        if (returnType === 'string') {
          return UTF8ToString(ret);
        }
        if (returnType === 'boolean') return Boolean(ret);
        return ret;
      }
  
      var func = getCFunc(ident);
      var cArgs = [];
      var stack = 0;
      assert(returnType !== 'array', 'return type should not be "array"');
      if (args) {
        for (var i = 0; i < args.length; i++) {
          var converter = toC[argTypes[i]];
          if (converter) {
            if (!stack) stack = stackSave();
            cArgs[i] = converter(args[i]);
          } else {
            cArgs[i] = args[i];
          }
        }
      }
      var ret = func(...cArgs);
      function onDone(ret) {
        if (stack) stackRestore(stack);
        return convertReturnValue(ret);
      }
  
      ret = onDone(ret);
      return ret;
    };
  var stringToNewUTF8 = (str) => {
      var size = lengthBytesUTF8(str) + 1;
      var ret = _malloc(size);
      if (ret) stringToUTF8(str, ret, size);
      return ret;
    };
// End JS library code

// include: postlibrary.js
// This file is included after the automatically-generated JS library code
// but before the wasm module is created.

{

  // Begin ATMODULES hooks
  if (Module['noExitRuntime']) noExitRuntime = Module['noExitRuntime'];
if (Module['print']) out = Module['print'];
if (Module['printErr']) err = Module['printErr'];

Module['FS_createDataFile'] = FS.createDataFile;
Module['FS_createPreloadedFile'] = FS.createPreloadedFile;

  // End ATMODULES hooks

  checkIncomingModuleAPI();

  if (Module['arguments']) programArgs = Module['arguments'];
  if (Module['thisProgram']) thisProgram = Module['thisProgram'];

  // Assertions on removed incoming Module JS APIs.
  assert(typeof Module['memoryInitializerPrefixURL'] === 'undefined', 'Module.memoryInitializerPrefixURL option was removed, use Module.locateFile instead');
  assert(typeof Module['pthreadMainPrefixURL'] === 'undefined', 'Module.pthreadMainPrefixURL option was removed, use Module.locateFile instead');
  assert(typeof Module['cdInitializerPrefixURL'] === 'undefined', 'Module.cdInitializerPrefixURL option was removed, use Module.locateFile instead');
  assert(typeof Module['filePackagePrefixURL'] === 'undefined', 'Module.filePackagePrefixURL option was removed, use Module.locateFile instead');
  assert(typeof Module['read'] === 'undefined', 'Module.read option was removed');
  assert(typeof Module['readAsync'] === 'undefined', 'Module.readAsync option was removed (modify readAsync in JS)');
  assert(typeof Module['readBinary'] === 'undefined', 'Module.readBinary option was removed (modify readBinary in JS)');
  assert(typeof Module['setWindowTitle'] === 'undefined', 'Module.setWindowTitle option was removed (modify emscripten_set_window_title in JS)');
  assert(typeof Module['TOTAL_MEMORY'] === 'undefined', 'Module.TOTAL_MEMORY has been renamed Module.INITIAL_MEMORY');
  assert(typeof Module['ENVIRONMENT'] === 'undefined', 'Module.ENVIRONMENT has been deprecated. To force the environment, use the ENVIRONMENT compile-time option (for example, -sENVIRONMENT=web or -sENVIRONMENT=node)');
  assert(typeof Module['STACK_SIZE'] === 'undefined', 'STACK_SIZE can no longer be set at runtime.  Use -sSTACK_SIZE at link time')
  // If memory is defined in wasm, the user can't provide it, or set INITIAL_MEMORY
  assert(typeof Module['wasmMemory'] === 'undefined', 'Use of `wasmMemory` detected.  Use -sIMPORTED_MEMORY to define wasmMemory externally');
  assert(typeof Module['INITIAL_MEMORY'] === 'undefined', 'Detected runtime INITIAL_MEMORY setting.  Use -sIMPORTED_MEMORY to define wasmMemory dynamically');

  var preInit = Module['preInit'];
  if (preInit) {
    if (typeof preInit === 'function') Module['preInit'] = preInit = [preInit];
    // Written as a loop so that preInit functions that themselves add more
    // preInit functions.  Is this actually needed?
    while (preInit.length > 0) {
      preInit.shift()();
    }
  }
  consumedModuleProp('preInit');
}

// Begin runtime exports
  Module['ccall'] = ccall;
  Module['stringToNewUTF8'] = stringToNewUTF8;
  var missingLibrarySymbols = [
  'writeI53ToI64',
  'writeI53ToI64Clamped',
  'writeI53ToI64Signaling',
  'writeI53ToU64Clamped',
  'writeI53ToU64Signaling',
  'readI53FromI64',
  'readI53FromU64',
  'convertI32PairToI53',
  'convertI32PairToI53Checked',
  'convertU32PairToI53',
  'getTempRet0',
  'setTempRet0',
  'createNamedFunction',
  'zeroMemory',
  'exitJS',
  'withStackSave',
  'strError',
  'inetPton4',
  'inetNtop4',
  'inetPton6',
  'inetNtop6',
  'readEmAsmArgs',
  'jstoi_q',
  'getExecutableName',
  'autoResumeAudioContext',
  'getDynCaller',
  'dynCall',
  'getWasmTableEntry',
  'handleException',
  'keepRuntimeAlive',
  'runtimeKeepalivePush',
  'runtimeKeepalivePop',
  'callUserCallback',
  'maybeExit',
  'asyncLoad',
  'asmjsMangle',
  'mmapAlloc',
  'HandleAllocator',
  'getUniqueRunDependency',
  'addRunDependency',
  'removeRunDependency',
  'addOnInit',
  'addOnPostCtor',
  'addOnPreMain',
  'addOnExit',
  'STACK_SIZE',
  'STACK_ALIGN',
  'POINTER_SIZE',
  'ASSERTIONS',
  'cwrap',
  'convertJsFunctionToWasm',
  'getEmptyTableSlot',
  'updateTableMap',
  'getFunctionAddress',
  'removeFunction',
  'setValue',
  'getValue',
  'intArrayFromString',
  'intArrayToString',
  'AsciiToString',
  'stringToAscii',
  'UTF16ToString',
  'stringToUTF16',
  'lengthBytesUTF16',
  'UTF32ToString',
  'stringToUTF32',
  'lengthBytesUTF32',
  'registerKeyEventCallback',
  'maybeCStringToJsString',
  'findEventTarget',
  'getBoundingClientRect',
  'fillMouseEventData',
  'registerMouseEventCallback',
  'registerWheelEventCallback',
  'registerUiEventCallback',
  'registerFocusEventCallback',
  'fillDeviceOrientationEventData',
  'registerDeviceOrientationEventCallback',
  'fillDeviceMotionEventData',
  'registerDeviceMotionEventCallback',
  'screenOrientation',
  'fillOrientationChangeEventData',
  'registerOrientationChangeEventCallback',
  'fillFullscreenChangeEventData',
  'registerFullscreenChangeEventCallback',
  'callCanvasResizedCallback',
  'JSEvents_requestFullscreen',
  'JSEvents_resizeCanvasForFullscreen',
  'registerRestoreOldStyle',
  'hideEverythingExceptGivenElement',
  'restoreHiddenElements',
  'setLetterbox',
  'currentFullscreenStrategy',
  'softFullscreenResizeWebGLRenderTarget',
  'doRequestFullscreen',
  'fillPointerlockChangeEventData',
  'registerPointerlockChangeEventCallback',
  'registerPointerlockErrorEventCallback',
  'requestPointerLock',
  'fillVisibilityChangeEventData',
  'registerVisibilityChangeEventCallback',
  'registerTouchEventCallback',
  'fillGamepadEventData',
  'registerGamepadEventCallback',
  'registerBeforeUnloadEventCallback',
  'fillBatteryEventData',
  'registerBatteryEventCallback',
  'setCanvasElementSize',
  'getCanvasElementSize',
  'jsStackTrace',
  'getCallstack',
  'convertPCtoSourceLocation',
  'getEnvStrings',
  'wasiRightsToMuslOFlags',
  'wasiOFlagsToMuslOFlags',
  'initRandomFill',
  'randomFill',
  'safeSetTimeout',
  'safeClearTimeout',
  'setImmediateWrapped',
  'safeRequestAnimationFrame',
  'clearImmediateWrapped',
  'registerPostMainLoop',
  'registerPreMainLoop',
  'getPromise',
  'makePromise',
  'addPromise',
  'idsToPromises',
  'makePromiseCallback',
  'findMatchingCatch',
  'incrementUncaughtExceptionCount',
  'decrementUncaughtExceptionCount',
  'Browser_asyncPrepareDataCounter',
  'isLeapYear',
  'ydayFromDate',
  'arraySum',
  'addDays',
  'getSocketFromFD',
  'getSocketAddress',
  'FS_createPreloadedFile',
  'FS_preloadFile',
  'FS_modeStringToFlags',
  'FS_getMode',
  'FS_fileDataToTypedArray',
  'FS_stdin_getChar',
  'FS_mkdirTree',
  '_setNetworkCallback',
  'heapObjectForWebGLType',
  'toTypedArrayIndex',
  'webgl_enable_ANGLE_instanced_arrays',
  'webgl_enable_OES_vertex_array_object',
  'webgl_enable_WEBGL_draw_buffers',
  'webgl_enable_WEBGL_multi_draw',
  'webgl_enable_EXT_polygon_offset_clamp',
  'webgl_enable_EXT_clip_control',
  'webgl_enable_WEBGL_polygon_mode',
  'emscriptenWebGLGet',
  'computeUnpackAlignedImageSize',
  'colorChannelsInGlTextureFormat',
  'emscriptenWebGLGetTexPixelData',
  'emscriptenWebGLGetUniform',
  'webglGetProgramUniformLocation',
  'webglGetUniformLocation',
  'webglPrepareUniformLocationsBeforeFirstUse',
  'webglGetLeftBracePos',
  'emscriptenWebGLGetVertexAttrib',
  '__glGetActiveAttribOrUniform',
  'writeGLArray',
  'registerWebGlEventCallback',
  'runAndAbortIfError',
  'writeStringToMemory',
  'writeAsciiToMemory',
  'allocateUTF8',
  'allocateUTF8OnStack',
  'demangle',
  'stackTrace',
  'getNativeTypeSize',
];
missingLibrarySymbols.forEach(missingLibrarySymbol)

  var unexportedSymbols = [
  'run',
  'out',
  'err',
  'callMain',
  'abort',
  'wasmExports',
  'writeStackCookie',
  'checkStackCookie',
  'INT53_MAX',
  'INT53_MIN',
  'bigintToI53Checked',
  'HEAP8',
  'HEAPU8',
  'HEAP16',
  'HEAPU16',
  'HEAP32',
  'HEAPU32',
  'HEAPF32',
  'HEAPF64',
  'HEAP64',
  'HEAPU64',
  'stackSave',
  'stackRestore',
  'stackAlloc',
  'ptrToString',
  'getHeapMax',
  'growMemory',
  'ENV',
  'ERRNO_CODES',
  'warnOnce',
  'readEmAsmArgsArray',
  'alignMemory',
  'wasmTable',
  'wasmMemory',
  'noExitRuntime',
  'addOnPreRun',
  'addOnPostRun',
  'freeTableIndexes',
  'functionsInTableMap',
  'addFunction',
  'PATH',
  'PATH_FS',
  'UTF8Decoder',
  'UTF8ArrayToString',
  'UTF8ToString',
  'stringToUTF8Array',
  'stringToUTF8',
  'lengthBytesUTF8',
  'UTF16Decoder',
  'stringToUTF8OnStack',
  'writeArrayToMemory',
  'JSEvents',
  'specialHTMLTargets',
  'findCanvasEventTarget',
  'restoreOldWindowedStyle',
  'UNWIND_CACHE',
  'ExitStatus',
  'checkWasiClock',
  'flush_NO_FILESYSTEM',
  'emSetImmediate',
  'emClearImmediate',
  'promiseMap',
  'uncaughtExceptionCount',
  'exceptionCaught',
  'ExceptionInfo',
  'Browser',
  'requestFullscreen',
  'setCanvasSize',
  'createContext',
  'wget',
  'MONTH_DAYS_REGULAR',
  'MONTH_DAYS_LEAP',
  'MONTH_DAYS_REGULAR_CUMULATIVE',
  'MONTH_DAYS_LEAP_CUMULATIVE',
  'SYSCALLS',
  'preloadPlugins',
  'FS_stdin_getChar_buffer',
  'FS_unlink',
  'FS_createPath',
  'FS_createDevice',
  'FS_readFile',
  'FS',
  'FS_lookupPath',
  'FS_getPath',
  'FS_hashName',
  'FS_hashAddNode',
  'FS_hashRemoveNode',
  'FS_lookupNode',
  'FS_createNode',
  'FS_destroyNode',
  'FS_isRoot',
  'FS_isMountpoint',
  'FS_isFile',
  'FS_isDir',
  'FS_isLink',
  'FS_isChrdev',
  'FS_isBlkdev',
  'FS_isFIFO',
  'FS_isSocket',
  'FS_flagsToPermissionString',
  'FS_nodePermissions',
  'FS_mayLookup',
  'FS_mayCreate',
  'FS_mayDelete',
  'FS_mayOpen',
  'FS_checkOpExists',
  'FS_nextfd',
  'FS_getStreamChecked',
  'FS_getStream',
  'FS_createStream',
  'FS_closeStream',
  'FS_dupStream',
  'FS_doSetAttr',
  'FS_major',
  'FS_minor',
  'FS_makedev',
  'FS_registerDevice',
  'FS_getDevice',
  'FS_getMounts',
  'FS_syncfs',
  'FS_mount',
  'FS_unmount',
  'FS_lookup',
  'FS_mknod',
  'FS_statfs',
  'FS_statfsStream',
  'FS_statfsNode',
  'FS_create',
  'FS_mkdir',
  'FS_mkdev',
  'FS_symlink',
  'FS_link',
  'FS_rename',
  'FS_rmdir',
  'FS_readdir',
  'FS_readlink',
  'FS_stat',
  'FS_fstat',
  'FS_lstat',
  'FS_doChmod',
  'FS_chmod',
  'FS_lchmod',
  'FS_fchmod',
  'FS_doChown',
  'FS_chown',
  'FS_lchown',
  'FS_fchown',
  'FS_doTruncate',
  'FS_truncate',
  'FS_ftruncate',
  'FS_utime',
  'FS_open',
  'FS_close',
  'FS_isClosed',
  'FS_llseek',
  'FS_read',
  'FS_write',
  'FS_mmap',
  'FS_msync',
  'FS_ioctl',
  'FS_writeFile',
  'FS_cwd',
  'FS_chdir',
  'FS_createDefaultDirectories',
  'FS_createDefaultDevices',
  'FS_createSpecialDirectories',
  'FS_createStandardStreams',
  'FS_staticInit',
  'FS_init',
  'FS_quit',
  'FS_analyzePath',
  'FS_createFile',
  'FS_createDataFile',
  'FS_forceLoadFile',
  'FS_createLazyFile',
  'MEMFS',
  'TTY',
  'PIPEFS',
  'SOCKFS',
  'tempFixedLengthArray',
  'miniTempWebGLFloatBuffers',
  'miniTempWebGLIntBuffers',
  'GL',
  'AL',
  'GLUT',
  'EGL',
  'GLEW',
  'IDBStore',
  'SDL',
  'SDL_gfx',
  'print',
  'printErr',
  'jstoi_s',
];
unexportedSymbols.forEach(unexportedRuntimeSymbol);

  // End runtime exports
  // Begin JS library exports
  // End JS library exports

// end include: postlibrary.js

function checkIncomingModuleAPI() {
  ignoredModuleProp('fetchSettings');
  ignoredModuleProp('logReadFiles');
  ignoredModuleProp('loadSplitModule');
  ignoredModuleProp('onMalloc');
  ignoredModuleProp('onRealloc');
  ignoredModuleProp('onFree');
  ignoredModuleProp('onSbrkGrow');
  ignoredModuleProp('onCOSCacheHit');
  ignoredModuleProp('onCOSCacheMiss');
  ignoredModuleProp('onCOSStore');
  ignoredModuleProp('GL_MAX_TEXTURE_IMAGE_UNITS');
  ignoredModuleProp('SDL_canPlayWithWebAudio');
  ignoredModuleProp('SDL_numSimultaneouslyQueuedBuffers');
  ignoredModuleProp('freePreloadedMediaOnUse');
  ignoredModuleProp('preinitializedWebGLContext');
  ignoredModuleProp('keyboardListeningElement');
  ignoredModuleProp('doNotCaptureKeyboard');
  ignoredModuleProp('extraStackTrace');
  ignoredModuleProp('preloadPlugins');
  ignoredModuleProp('preMainLoop');
  ignoredModuleProp('postMainLoop');
  ignoredModuleProp('forcedAspectRatio');
  ignoredModuleProp('mainScriptUrlOrBlob');
  ignoredModuleProp('onFullScreen');
  ignoredModuleProp('INITIAL_MEMORY');
  ignoredModuleProp('wasmMemory');
  ignoredModuleProp('wasmBinary');
}

// Imports from the Wasm binary.
var _muat = Module['_muat'] = makeInvalidEarlyAccess('_muat');
var _kedalamanTerburuk = Module['_kedalamanTerburuk'] = makeInvalidEarlyAccess('_kedalamanTerburuk');
var _jalankan = Module['_jalankan'] = makeInvalidEarlyAccess('_jalankan');
var _waktuTerakhir = Module['_waktuTerakhir'] = makeInvalidEarlyAccess('_waktuTerakhir');
var _ulangTerakhir = Module['_ulangTerakhir'] = makeInvalidEarlyAccess('_ulangTerakhir');
var _fflush = makeInvalidEarlyAccess('_fflush');
var _strerror = makeInvalidEarlyAccess('_strerror');
var _malloc = Module['_malloc'] = makeInvalidEarlyAccess('_malloc');
var _free = Module['_free'] = makeInvalidEarlyAccess('_free');
var _setThrew = makeInvalidEarlyAccess('_setThrew');
var _emscripten_stack_init = makeInvalidEarlyAccess('_emscripten_stack_init');
var _emscripten_stack_get_free = makeInvalidEarlyAccess('_emscripten_stack_get_free');
var _emscripten_stack_get_base = makeInvalidEarlyAccess('_emscripten_stack_get_base');
var _emscripten_stack_get_end = makeInvalidEarlyAccess('_emscripten_stack_get_end');
var __emscripten_stack_restore = makeInvalidEarlyAccess('__emscripten_stack_restore');
var __emscripten_stack_alloc = makeInvalidEarlyAccess('__emscripten_stack_alloc');
var _emscripten_stack_get_current = makeInvalidEarlyAccess('_emscripten_stack_get_current');
var memory = makeInvalidEarlyAccess('memory');
var __indirect_function_table = makeInvalidEarlyAccess('__indirect_function_table');
var wasmMemory = makeInvalidEarlyAccess('wasmMemory');

function assignWasmExports(wasmExports) {
  assert(typeof wasmExports['muat'] !== 'undefined', 'missing Wasm export: muat');
  assert(typeof wasmExports['kedalamanTerburuk'] !== 'undefined', 'missing Wasm export: kedalamanTerburuk');
  assert(typeof wasmExports['jalankan'] !== 'undefined', 'missing Wasm export: jalankan');
  assert(typeof wasmExports['waktuTerakhir'] !== 'undefined', 'missing Wasm export: waktuTerakhir');
  assert(typeof wasmExports['ulangTerakhir'] !== 'undefined', 'missing Wasm export: ulangTerakhir');
  assert(typeof wasmExports['fflush'] !== 'undefined', 'missing Wasm export: fflush');
  assert(typeof wasmExports['strerror'] !== 'undefined', 'missing Wasm export: strerror');
  assert(typeof wasmExports['malloc'] !== 'undefined', 'missing Wasm export: malloc');
  assert(typeof wasmExports['free'] !== 'undefined', 'missing Wasm export: free');
  assert(typeof wasmExports['setThrew'] !== 'undefined', 'missing Wasm export: setThrew');
  assert(typeof wasmExports['emscripten_stack_init'] !== 'undefined', 'missing Wasm export: emscripten_stack_init');
  assert(typeof wasmExports['emscripten_stack_get_free'] !== 'undefined', 'missing Wasm export: emscripten_stack_get_free');
  assert(typeof wasmExports['emscripten_stack_get_base'] !== 'undefined', 'missing Wasm export: emscripten_stack_get_base');
  assert(typeof wasmExports['emscripten_stack_get_end'] !== 'undefined', 'missing Wasm export: emscripten_stack_get_end');
  assert(typeof wasmExports['_emscripten_stack_restore'] !== 'undefined', 'missing Wasm export: _emscripten_stack_restore');
  assert(typeof wasmExports['_emscripten_stack_alloc'] !== 'undefined', 'missing Wasm export: _emscripten_stack_alloc');
  assert(typeof wasmExports['emscripten_stack_get_current'] !== 'undefined', 'missing Wasm export: emscripten_stack_get_current');
  assert(typeof wasmExports['memory'] !== 'undefined', 'missing Wasm export: memory');
  assert(typeof wasmExports['__indirect_function_table'] !== 'undefined', 'missing Wasm export: __indirect_function_table');
  _muat = Module['_muat'] = createExportWrapper('muat', wasmExports['muat'], 1);
  _kedalamanTerburuk = Module['_kedalamanTerburuk'] = createExportWrapper('kedalamanTerburuk', wasmExports['kedalamanTerburuk'], 2);
  _jalankan = Module['_jalankan'] = createExportWrapper('jalankan', wasmExports['jalankan'], 4);
  _waktuTerakhir = Module['_waktuTerakhir'] = createExportWrapper('waktuTerakhir', wasmExports['waktuTerakhir'], 0);
  _ulangTerakhir = Module['_ulangTerakhir'] = createExportWrapper('ulangTerakhir', wasmExports['ulangTerakhir'], 0);
  _fflush = createExportWrapper('fflush', wasmExports['fflush'], 1);
  _strerror = createExportWrapper('strerror', wasmExports['strerror'], 1);
  _malloc = Module['_malloc'] = createExportWrapper('malloc', wasmExports['malloc'], 1);
  _free = Module['_free'] = createExportWrapper('free', wasmExports['free'], 1);
  _setThrew = createExportWrapper('setThrew', wasmExports['setThrew'], 2);
  _emscripten_stack_init = wasmExports['emscripten_stack_init'];
  _emscripten_stack_get_free = wasmExports['emscripten_stack_get_free'];
  _emscripten_stack_get_base = wasmExports['emscripten_stack_get_base'];
  _emscripten_stack_get_end = wasmExports['emscripten_stack_get_end'];
  __emscripten_stack_restore = wasmExports['_emscripten_stack_restore'];
  __emscripten_stack_alloc = wasmExports['_emscripten_stack_alloc'];
  _emscripten_stack_get_current = wasmExports['emscripten_stack_get_current'];
  memory = wasmMemory = wasmExports['memory'];
  __indirect_function_table = wasmExports['__indirect_function_table'];
}

var wasmImports = {
  /** @export */
  __cxa_throw: ___cxa_throw,
  /** @export */
  _abort_js: __abort_js,
  /** @export */
  clock_time_get: _clock_time_get,
  /** @export */
  emscripten_resize_heap: _emscripten_resize_heap,
  /** @export */
  fd_close: _fd_close,
  /** @export */
  fd_seek: _fd_seek,
  /** @export */
  fd_write: _fd_write
};


// include: postamble.js
// === Auto-generated postamble setup entry stuff ===

var calledRun;

function stackCheckInit() {
  // This is normally called automatically during __wasm_call_ctors but need to
  // get these values before even running any of the ctors so we call it redundantly
  // here.
  _emscripten_stack_init();
  // TODO(sbc): Move writeStackCookie to native to to avoid this.
  writeStackCookie();
}

async function run() {
  assert(!calledRun);
  calledRun = true;

  stackCheckInit();

  preRun();

  var setStatus = Module['setStatus'];
  if (setStatus) {
    setStatus('Running...');
    // Yield to the event loop to allow the browser to paint "Running..."
    await new Promise((resolve) => setTimeout(resolve, 1));
    // Then we want to clear the status text, but only after the rest of this function runs.
    setTimeout(setStatus, 1, '');
  }

  if (ABORT) return;

  initRuntime();

  Module['onRuntimeInitialized']?.();
  consumedModuleProp('onRuntimeInitialized');

  assert(!Module['_main'], 'compiled without a main, but one is present. if you added it from JS, use Module["onRuntimeInitialized"]');

  postRun();
}

function checkUnflushedContent() {
  // Compiler settings do not allow exiting the runtime, so flushing
  // the streams is not possible. but in ASSERTIONS mode we check
  // if there was something to flush, and if so tell the user they
  // should request that the runtime be exitable.
  // Normally we would not even include flush() at all, but in ASSERTIONS
  // builds we do so just for this check, and here we see if there is any
  // content to flush, that is, we check if there would have been
  // something a non-ASSERTIONS build would have not seen.
  // How we flush the streams depends on whether we are in SYSCALLS_REQUIRE_FILESYSTEM=0
  // mode (which has its own special function for this; otherwise, all
  // the code is inside libc)
  var oldOut = out;
  var oldErr = err;
  var has = false;
  out = err = (x) => {
    has = true;
  }
  try { // it doesn't matter if it fails
    flush_NO_FILESYSTEM();
  } catch(e) {}
  out = oldOut;
  err = oldErr;
  if (has) {
    warnOnce('stdio streams had content in them that was not flushed. you should set EXIT_RUNTIME to 1 (see the Emscripten FAQ), or make sure to emit a newline when you printf etc.');
    warnOnce('(this may also be due to not including full filesystem support - try building with -sFORCE_FILESYSTEM)');
  }
}

var wasmExports;

// In modularize mode the generated code is within a factory function so we
// can use await here (since it's not top-level-await).
wasmExports = await createWasm();
await run();

// end include: postamble.js

// include: postamble_modularize.js
// In MODULARIZE mode we wrap the generated code in a factory function
// and return either the Module itself, or a promise of the module.

// Assertion for attempting to access module properties on the incoming
// moduleArg.  In the past we used this object as the prototype of the module
// and assigned properties to it, but now we return a distinct object.  This
// keeps the instance private until it is ready (i.e the promise has been
// resolved).
for (const prop of Object.keys(Module)) {
  if (!(prop in moduleArg)) {
    Object.defineProperty(moduleArg, prop, {
      configurable: true,
      get() {
        abort(`Access to module property ('${prop}') is no longer possible via the module constructor argument; Instead, use the result of the module constructor.`)
      }
    });
  }
}
// end include: postamble_modularize.js



  return Module;
}

// Export using a UMD style export, or ES6 exports if selected
if (typeof exports === 'object' && typeof module === 'object') {
  module.exports = createNSM;
  // This default export looks redundant, but it allows TS to import this
  // commonjs style module.
  module.exports.default = createNSM;
} else if (typeof define === 'function' && define['amd'])
  define([], () => createNSM);

