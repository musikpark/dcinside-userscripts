// ==UserScript==
// @name DCInside One-Click Login
// @namespace dcinside-autologin
// @version 3.0.0
// @description Sign in to DCInside galleries with one click.
// @match https://gall.dcinside.com/*
// @match https://sign.dcinside.com/login*
// @run-at document-idle
// @noframes
// @inject-into content
// @grant GM.getValue
// @grant GM.setValue
// @grant GM.deleteValue
// @grant GM.listValues
// ==/UserScript==

(() => {
  'use strict';

  const USER_ID = 'INPUT_ID_HERE';
  const PASSWORD = 'INPUT_PASSWORD_HERE';
  if (!USER_ID.trim() || !PASSWORD) return;

  const GALLERY = 'https://gall.dcinside.com';
  const SIGN = 'https://sign.dcinside.com';
  const LOGIN = /^\/login\/?$/;
  const PREFIX = 'dc-login:';
  const TTL = 120_000;

  function galleryReturn(url) {
    try {
      const target = new URL(url.searchParams.get('s_url'));
      return target.origin === GALLERY && !target.username && !target.password
        ? target.href : null;
    } catch {
      return null;
    }
  }

  function submitLogin() {
    const form = document.querySelector('form[name="login"]');
    if (!form || form.action !== `${SIGN}/login/member_check` ||
        form.method !== 'post' || form.target) return;

    const id = form.querySelector('input#id[name="user_id"][type="text"]');
    const pw = form.querySelector('input#pw[name="pw"][type="password"]');
    const button = form.querySelector('button[type="submit"]');
    const visible = el => el?.getClientRects().length &&
      getComputedStyle(el).visibility === 'visible';

    if (![id, pw, button].every(visible) || button.form !== form ||
        button.matches(':disabled,[formaction],[formmethod],[formtarget]') ||
        pw.value || (id.value && id.value !== USER_ID)) return;

    const extraField = [...form.elements].some(el => el !== id && el !== pw &&
      el.matches('input:not([type="hidden"], #checksaveid[type="checkbox"]), select, textarea') &&
      visible(el));
    const challenges = document.querySelectorAll(
      'iframe[src*="captcha" i], input[autocomplete="one-time-code"]',
    );
    if (extraField || [...challenges].some(visible)) return;

    id.value = USER_ID;
    pw.value = PASSWORD;
    button.click();
  }

  if (location.origin === GALLERY) {
    let opening = false;

    document.addEventListener('click', async event => {
      if (!event.isTrusted || event.defaultPrevented || event.button !== 0 ||
          event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

      const link = event.target.closest?.('a[href]');
      if (!link || (link.target && link.target.toLowerCase() !== '_self') ||
          !/^(?:로그인|로그인해주세요\.?)$/.test(link.textContent.replace(/\s+/g, ''))) return;

      const url = new URL(link.href);
      if (url.origin !== SIGN || url.username || url.password || !LOGIN.test(url.pathname)) return;
      const returnTo = galleryReturn(url);
      if (!returnTo) return;

      event.preventDefault();
      if (opening) return;
      opening = true;

      try {
        const now = Date.now();
        const stale = (await GM.listValues()).filter(key => key.startsWith(PREFIX) &&
          now - Number(key.slice(PREFIX.length).split('.')[0]) > TTL);
        await Promise.all(stale.map(key => GM.deleteValue(key)));

        const token = `${now}.${crypto.randomUUID()}`;
        await GM.setValue(PREFIX + token, returnTo);
        url.hash = `vm-dc-login=${token}`;
      } catch {
        // If userscript storage is unavailable, open the official sign-in form.
      }
      location.assign(url.href);
    }, true);

    window.addEventListener('pageshow', event => {
      if (event.persisted) opening = false;
    });
    return;
  }

  if (location.origin !== SIGN || !LOGIN.test(location.pathname)) return;

  const url = new URL(location.href);
  const match = /^#vm-dc-login=((\d{13})\.[0-9a-f-]{36})$/.exec(url.hash);
  if (!match || Date.now() - Number(match[2]) > TTL) return;

  const returnTo = galleryReturn(url);
  if (!returnTo) return;

  const key = PREFIX + match[1];
  navigator.locks?.request(key, { ifAvailable: true }, async lock => {
    if (!lock || await GM.getValue(key) !== returnTo) return;
    await GM.deleteValue(key);
    url.hash = '';
    history.replaceState(history.state, '', url.href);
    submitLogin();
  }).catch(() => {});
})();
