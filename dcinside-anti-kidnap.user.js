// ==UserScript==
// @name         DCInside Anti-Kidnap
// @namespace    http://tampermonkey.net/
// @version      1.2
// @description  Automatically enables No Repost and Realtime Best Exclusion when writing a post.
// @match        https://gall.dcinside.com/board/write/*
// @match        https://gall.dcinside.com/mgallery/board/write/*
// @match        https://gall.dcinside.com/mini/board/write/*
// @grant        none
// ==/UserScript==

(() => {
    'use strict';

    function selectOptions() {
        document.querySelector('#btn_pumx:not(.on)')?.click();
        document.querySelector('button[data-best-switch][aria-pressed="false"]')?.click();
    }

    if (document.readyState === 'complete') {
        selectOptions();
    } else {
        window.addEventListener('load', selectOptions, { once: true });
    }
})();
