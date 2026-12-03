// ==UserScript==
// @name         Chess Helper Loader
// @name:ru      Chess Helper Loader
// @namespace    local.chesscom.coachicons
// @version      1.0.11
// @icon         https://raw.githubusercontent.com/tenmich/chess-helper/main/icon.jpg
// @author       @chesshelperr
// @description  Loads Chess Helper from GitHub in userscript managers.
// @match        https://www.chess.com/*
// @match        https://lichess.org/*
// @match        https://www.pychess.org/*
// @match        https://pychess.org/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @connect      raw.githubusercontent.com
// @noframes
// @run-at       document-idle
// @sandbox      JavaScript
// @require      https://raw.githubusercontent.com/tenmich/chess-helper/main/helper.js?release=1.0.11
// @updateURL    https://raw.githubusercontent.com/tenmich/chess-helper/main/loader.user.js
// @downloadURL  https://raw.githubusercontent.com/tenmich/chess-helper/main/loader.user.js
// ==/UserScript==

(function startChessHelperLoader() {
  'use strict';

  const bootKey = Symbol.for('chess-helper.stay.boot.1');
  const ready = 'chess-helper:stay-ready';
  const apis = {
    GM_getValue: typeof GM_getValue === 'function' ? GM_getValue : undefined,
    GM_setValue: typeof GM_setValue === 'function' ? GM_setValue : undefined,
    GM_registerMenuCommand: typeof GM_registerMenuCommand === 'function' ? GM_registerMenuCommand : undefined,
    GM_xmlhttpRequest: typeof GM_xmlhttpRequest === 'function' ? GM_xmlhttpRequest : undefined,
  };

  function launch() {
    const boot = globalThis[bootKey];
    if (typeof boot !== 'function') return false;
    document.removeEventListener(ready, launch);
    boot(apis);
    return true;
  }

  if (!launch()) document.addEventListener(ready, launch);
})();
