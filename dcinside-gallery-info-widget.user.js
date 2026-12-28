// ==UserScript==
// @name         DCInside Gallery Info Widget
// @match        https://gall.dcinside.com/mgallery/board/lists*
// @match        https://gall.dcinside.com/mini/board/lists*
// @match        https://gall.dcinside.com/board/lists*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  // Shared widget styles and gallery-specific styles
  const PANEL_CSS = `
    #dc-gallery-panel {
      position: relative;
      box-sizing: border-box !important;
      width: 100%;
      margin: 15px 0;
      padding: 0 13px 16px;
      border: 1px solid #ccc !important;
      background: #fff;
    }
    #dc-gallery-panel .dc-gallery-title {
      font-size: 14px;
      line-height: 22px;
      padding: 12px 2px;
      border-bottom: 1px dashed #aaa;
    }
  `;

  const REGULAR_ORIGIN_CSS = `
    .dc-regular-issue-origin .issue_wrap {
      border-top: 0 !important;
      padding: 0 !important;
    }
    .dc-regular-issue-origin .issuebox {
      margin: 0 !important;
    }
    .dc-regular-issue-origin .banner_box {
      display: none !important;
    }
  `;

  const REGULAR_CSS = `
    #dc-gallery-panel #gall_top_recom {
      display: block !important;
      width: 100% !important;
      margin: 0 !important;
      border-bottom: 0 !important;
    }
    #dc-gallery-panel .dc-concept-page {
      padding-top: 12px;
    }
    #dc-gallery-panel .dc-concept-page + .dc-concept-page {
      border-top: 1px dashed #ccc;
      margin-top: 12px;
    }
    #dc-gallery-panel .dc-concept-feature {
      display: block;
      overflow: hidden;
    }
    #dc-gallery-panel .dc-concept-feature img {
      display: block;
      width: 100%;
      height: auto;
      max-height: 180px;
      object-fit: contain;
    }
    #dc-gallery-panel .dc-concept-feature span {
      display: block;
      font-size: 13px;
      line-height: 18px;
      font-weight: bold;
      overflow-wrap: anywhere;
    }
    #dc-gallery-panel .dc-concept-list {
      padding: 3px 0 0;
      margin: 0;
      list-style: none;
    }
    #dc-gallery-panel .dc-concept-list li {
      line-height: 23px;
      min-width: 0;
    }
    #dc-gallery-panel .dc-concept-list a {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `;

  const INTRO_CSS = `
    #dc-gallery-panel .dc-gallery-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    #dc-gallery-panel .dc-gallery-title > span {
      min-width: 0;
      overflow-wrap: anywhere;
    }
    #dc-gallery-panel .dc-gallery-title .btn_mngadmin_report {
      flex-shrink: 0;
      margin-left: auto;
      font-size: 12px;
      font-weight: normal;
      white-space: nowrap;
    }

    /* Gallery introduction */
    #dc-gallery-panel .issue_wrap {
      border-top: 0;
      padding: 0;
    }
    #dc-gallery-panel .issuebox {
      width: 100% !important;
      margin: 0 !important;
    }
    #dc-gallery-panel .issue_contentbox {
      border: 0 !important;
    }
    #dc-gallery-panel :is(.minor_intro_box, .img_contbox, .info_contbox, .mintro_txtbox) {
      float: none !important;
      width: 100% !important;
      height: auto !important;
      margin: 0 !important;
      box-sizing: border-box;
    }
    #dc-gallery-panel .minor_intro_box {
      padding: 12px 0 0 !important;
    }
    #dc-gallery-panel .bgcover {
      display: flex;
      justify-content: center;
    }
    #dc-gallery-panel .mintro_imgbox {
      float: none;
    }
    #dc-gallery-panel .mintro_txtbox {
      padding: 10px 0 !important;
      overflow-wrap: anywhere;
    }

    /* Moderator information */
    #dc-gallery-panel .info_cont {
      display: grid;
      grid-template-columns: 68px minmax(0, 1fr);
      gap: 5px;
      padding: 3px 0;
    }
    #dc-gallery-panel .info_cont :is(.tit, .cont) {
      float: none;
      width: auto;
      overflow-wrap: anywhere;
    }

    /* Adjust mini gallery spacing and moderator layout */
    #dc-gallery-panel .img_contbox {
      padding: 0 !important;
      border-right: 0 !important;
    }
    #dc-gallery-panel .mintro_imgbox {
      margin-right: 0 !important;
    }
    #dc-gallery-panel .info_contbox > .inner {
      height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: visible !important;
    }
    #dc-gallery-panel .mini_info {
      float: none !important;
      margin: 0 !important;
    }
    #dc-gallery-panel .mini_info :is(.rankingcon, .mini_ranktxt, .mini_ranknum, .rankgallshow, #hot_rank_pop2, #hot_rank_thumb) {
      display: none !important;
    }

    /* Hide original ranking badges and related controls */
    #dc-gallery-panel .minor_ranking_box {
      display: none !important;
    }
  `;

  function addStyle(css) {
    const style = document.createElement('style');
    style.textContent = css;
    (document.head || document.documentElement).append(style);
    return style;
  }

  function createPanel() {
    const panel = document.createElement('div');
    panel.id = 'dc-gallery-panel';
    const title = document.createElement('h3');
    title.className = 'dc-gallery-title';
    panel.append(title);
    return { panel, title };
  }

  function mountPanel(side, panel) {
    const anchor = side.querySelector('.r_timebest, .r_dcmedia, .r_recommend')?.closest('article');
    if (anchor?.parentElement === side) anchor.before(panel);
    else side.append(panel);
  }

  // Hide the issue box before moving it to prevent flickering
  const prehide = addStyle(`
    .left_content > article:has(> .issue_wrap) {
      display: none !important;
    }
  `);

  // Regular galleries: display only recommended posts provided by the server
  function initRegular(article, side, gallery) {
    const concept = article.querySelector('#gall_top_recom');
    if (!concept) return;

    const galleryId = new URL(location.href).searchParams.get('id');
    const textLinks = [...concept.querySelectorAll('.concept_txtlist li > a[href]')];
    const featureBlocks = [...concept.querySelectorAll('.concept_img')];
    const seen = new Set();

    function localPost(link) {
      if (!link || !galleryId || galleryId === 'dcbest') return null;
      try {
        const url = new URL(link.href, location.href);
        const post = url.searchParams.get('no');
        if (url.origin !== location.origin ||
            url.searchParams.get('id') !== galleryId ||
            !url.pathname.startsWith('/board/view') || !post) return null;
        return { href: url.href, post };
      } catch {
        return null;
      }
    }

    function takePost(link) {
      const item = localPost(link);
      const label = link?.textContent.trim();
      if (!item || !label || seen.has(item.post)) return null;
      seen.add(item.post);
      return { ...item, label };
    }

    // Group local recommended posts and featured images in their original page order
    const groups = [];
    const pages = Math.max(Math.ceil(textLinks.length / 5), featureBlocks.length);
    for (let page = 0; page < pages; page++) {
      const block = featureBlocks[page];
      const featured = takePost(block?.querySelector('.concept_txtbox strong a[href]'));
      const imageLink = block?.querySelector('.concept_imgbox[href]');
      const imagePost = localPost(imageLink);
      const image = featured && imagePost?.post === featured.post
        ? imageLink.querySelector('img') : null;
      const posts = textLinks.slice(page * 5, page * 5 + 5)
        .map(takePost).filter(Boolean);
      if (featured || posts.length) groups.push({ featured, image, posts });
    }

    // Keep related gallery and block settings popups in their original location
    article.classList.add('dc-regular-issue-origin');

    // Skip the widget when the list contains only site-wide Best posts
    if (!groups.length) {
      addStyle(REGULAR_ORIGIN_CSS);
      concept.remove();
      return;
    }

    addStyle(REGULAR_ORIGIN_CSS + PANEL_CSS + REGULAR_CSS);
    const { panel, title } = createPanel();
    title.textContent = gallery + ' - 개념글';

    function makeLink(item) {
      const a = document.createElement('a');
      a.href = item.href;
      a.textContent = item.label;
      a.title = item.label;
      return a;
    }

    const sections = [];
    for (const group of groups) {
      const section = document.createElement('div');
      section.className = 'dc-concept-page';
      const list = document.createElement('ul');
      list.className = 'dc-concept-list';
      const posts = [...group.posts];

      if (group.featured && group.image) {
        // Link the image and title together
        const card = document.createElement('a');
        card.className = 'dc-concept-feature';
        card.href = group.featured.href;
        card.title = group.featured.label;
        const caption = document.createElement('span');
        caption.textContent = group.featured.label;
        group.image.alt = '';
        card.append(group.image, caption);
        section.append(card);
      } else if (group.featured) {
        posts.unshift(group.featured);
      }

      for (const item of posts) {
        const li = document.createElement('li');
        li.append(makeLink(item));
        list.append(li);
      }
      if (posts.length) section.append(list);
      sections.push(section);
    }

    // Reuse links and images from the existing HTML for all pages
    concept.replaceChildren(...sections);
    panel.append(concept);
    mountPanel(side, panel);
  }

  function init() {
    try {
      const left = document.querySelector('.left_content');
      const side = document.querySelector('.right_content');
      const header = left?.querySelector(':scope > header');
      const article = left?.querySelector('.issue_wrap')?.closest('article');

      if (!header || !article || !side) return;

      // Extract the gallery name and rank
      const name = header.querySelector('.page_head h2 a')?.cloneNode(true);
      name?.querySelectorAll('.pagehead_titicon, .blind').forEach(el => el.remove());
      const gallery = (name?.textContent || '').trim().replace(/\s*갤러리$/, '');
      if (location.pathname.startsWith('/board/lists')) {
        initRegular(article, side, gallery);
        return;
      }
      const status = article.querySelector('.ranking_tit .blind, .mini_ranktxt')?.textContent.trim();
      const rank = article.querySelector('.mini_ranknum')?.textContent.trim() ||
        [...article.querySelectorAll('.rank_img .blind')]
          .map(el => el.textContent.trim()).join('');

      // Create the sidebar widget and title
      const { panel, title } = createPanel();
      const label = document.createElement('span');
      label.textContent = [gallery, [status, rank].filter(Boolean).join(' ')]
        .filter(Boolean).join(' - ');
      title.append(label);

      // Move the moderation history button
      const report = article.querySelector('.btn_mngadmin_report');
      if (report) {
        const row = report.closest('.info_cont');
        report.textContent = '관리 내역';
        title.append(report);
        if (row && !row.children.length) row.remove();
      }

      // Place mini gallery membership information at the bottom of the widget
      const miniInfo = article.querySelector('.fl.mini_info');
      if (miniInfo) article.querySelector('.issue_contentbox')?.append(miniInfo);

      // Insert the widget at the existing sidebar widget position
      addStyle(PANEL_CSS + INTRO_CSS);
      panel.append(article);
      mountPanel(side, panel);
    } finally {
      prehide.remove();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
