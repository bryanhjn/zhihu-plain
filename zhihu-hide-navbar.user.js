// ==UserScript==
// @name         知乎隐藏顶部导航栏
// @namespace    http://tampermonkey.net/
// @version      1.1.1
// @description  默认隐藏知乎顶部导航栏，右上角 + 号点击后恢复显示
// @author       you
// @match        https://www.zhihu.com/*
// @match        https://zhihu.com/*
// @match        https://zhuanlan.zhihu.com/*
// @run-at       document-end
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const BTN_ID = 'tm-zhihu-hide-navbar-btn';
  const STYLE_ID = 'tm-zhihu-hide-navbar-style';
  const HIDE_CLASS = 'tm-zhihu-nav-force-hide';

  // 知乎顶部导航相关选择器（覆盖主站 / 专栏等常见结构）
  const NAV_SELECTORS = [
    '.AppHeader',
    'header.AppHeader',
    '.TopstoryPageHeader',
    '.ColumnPageHeader',
    '.PageHeader',
    '#root > div > header',
  ];

  // true：导航栏处于隐藏状态，显示 + 按钮
  let navbarHidden = true;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${BTN_ID} {
        position: fixed;
        top: 8px;
        right: 8px;
        z-index: 2147483647;
        width: 22px;
        height: 22px;
        padding: 0;
        margin: 0;
        border: none;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.45);
        color: #fff;
        font-size: 16px;
        line-height: 22px;
        text-align: center;
        cursor: pointer;
        user-select: none;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
        transition: background 0.15s ease, transform 0.15s ease;
      }
      #${BTN_ID}:hover {
        background: rgba(0, 0, 0, 0.7);
        transform: scale(1.08);
      }
      #${BTN_ID}:active {
        transform: scale(0.96);
      }
      .${HIDE_CLASS} {
        display: none !important;
      }
    `;
    document.documentElement.appendChild(style);
  }

  function findNavBars() {
    const found = new Set();
    for (const selector of NAV_SELECTORS) {
      document.querySelectorAll(selector).forEach((el) => found.add(el));
    }
    return [...found];
  }

  function collectNavBars() {
    const navs = findNavBars();
    if (navs.length > 0) return navs;

    const fallback = [];
    document.querySelectorAll('header').forEach((header) => {
      const rect = header.getBoundingClientRect();
      if (rect.top <= 5 && rect.height > 0 && rect.height < 120) {
        fallback.push(header);
      }
    });
    return fallback;
  }

  function hideNavBars() {
    collectNavBars().forEach((nav) => nav.classList.add(HIDE_CLASS));
  }

  function showNavBars() {
    document.querySelectorAll('.' + HIDE_CLASS).forEach((el) => {
      el.classList.remove(HIDE_CLASS);
    });
  }

  function createButton() {
    if (document.getElementById(BTN_ID)) return;

    const btn = document.createElement('button');
    btn.id = BTN_ID;
    btn.type = 'button';
    btn.title = '显示顶部导航栏';
    btn.setAttribute('aria-label', '显示顶部导航栏');
    btn.textContent = '+';

    btn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      navbarHidden = false;
      showNavBars();
      btn.remove();
    });

    document.documentElement.appendChild(btn);
  }

  function init() {
    injectStyles();
    if (navbarHidden) {
      hideNavBars();
      createButton();
    } else {
      showNavBars();
    }
  }

  function start() {
    init();
    // 知乎为 SPA，路由切换后重新默认隐藏并挂载 + 按钮
    let lastUrl = location.href;
    const observer = new MutationObserver(() => {
      if (location.href !== lastUrl) {
        lastUrl = location.href;
        navbarHidden = true;
        setTimeout(init, 300);
        return;
      }

      if (!navbarHidden) return;

      hideNavBars();
      if (!document.getElementById(BTN_ID)) {
        createButton();
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  }

  if (document.documentElement) {
    start();
  } else {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  }
})();
