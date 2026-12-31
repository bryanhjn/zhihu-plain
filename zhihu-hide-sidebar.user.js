// ==UserScript==
// @name         知乎去掉右侧栏
// @namespace    http://tampermonkey.net/
// @version      1.0.1
// @description  去掉知乎右侧栏，信息流宽度撑满页面
// @author       you
// @match        https://www.zhihu.com/*
// @match        https://zhihu.com/*
// @match        https://zhuanlan.zhihu.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const STYLE_ID = 'tm-zhihu-hide-sidebar-style';
  const HIDE_CLASS = 'tm-zhihu-hide-side';
  const FULL_CLASS = 'tm-zhihu-full';
  const FIT_CLASS = 'tm-zhihu-fit';
  const HIDE_SELECTOR = [
    '.GlobalSideBar',
    '.Question-sideColumn',
    '.Post-SideBar',
    '.SearchSideBar',
    '.Profile-sideColumn',
    '.Topic-sideColumn',
  ].join(',');
  const LAYOUT_SELECTOR = [
    '.App-main',
    '.Topstory',
    '.Topstory-container',
    '.Topstory-mainColumn',
    '.Topstory-mainColumnCard',
    '.QuestionPage',
    '.Question-main',
    '.Question-mainColumn',
    '.QuestionHeader',
    '.QuestionHeader-content',
    '.QuestionHeader-main',
    '.QuestionHeader-footer',
    '.Profile-main',
    '.Profile-mainColumn',
    '.ProfileHeader-content',
    '.Post-Row',
    '.Post-Main',
    '.Post-NormalMain',
    '.Post-content',
    '.Post-RichTextContainer',
    '.SearchMain',
    '.Search-container',
    '.SearchResult',
  ].join(',');
  const SKIP_SELECTOR = [
    '.RichText',
    '.ztext',
    '.ContentItem',
    '.TopstoryItem',
    '.Post-RichText',
    '.CommentItem',
    '.Comments-container',
    '.CommentList',
    '.Topstory-mainColumn',
    '.Question-mainColumn',
    '.Profile-mainColumn',
    '.Post-Main',
    '.Post-NormalMain',
    '.Post-SideActions',
  ].join(',');
  const SIGNALS = ['创作中心', '大家都在搜', '盐言作者平台', '付费咨询', '知乎知学堂'];

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const root = document.documentElement;
    if (!root) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      ${HIDE_SELECTOR},
      .${HIDE_CLASS} {
        display: none !important;
        width: 0 !important;
        max-width: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        flex: 0 0 0 !important;
        overflow: hidden !important;
      }

      ${LAYOUT_SELECTOR},
      .${FULL_CLASS} {
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        flex: 1 1 auto !important;
        box-sizing: border-box !important;
      }

      .App-main,
      .Topstory-container,
      .Question-main,
      .Profile-main,
      .Post-Row,
      .SearchMain,
      .${FULL_CLASS} {
        padding-left: 0 !important;
        padding-right: 0 !important;
        gap: 0 !important;
        column-gap: 0 !important;
        justify-content: stretch !important;
      }

      .QuestionPage > div,
      .QuestionPage > section,
      .QuestionPage > main {
        max-width: 100% !important;
        min-width: 0 !important;
        box-sizing: border-box !important;
      }

      .${FIT_CLASS} {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        box-sizing: border-box !important;
      }

      .Topstory-mainColumn .Card,
      .Topstory-mainColumn .TopstoryItem,
      .Question-mainColumn .Card,
      .Profile-mainColumn .Card {
        max-width: none !important;
      }
    `;
    root.appendChild(style);
  }

  function needsWiden(el) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const width = parseFloat(cs.width);
    if (!width || width < 240) return false;
    const parentWidth = el.parentElement ? el.parentElement.clientWidth : window.innerWidth;
    if (!parentWidth) return false;
    const maxWidth = parseFloat(cs.maxWidth);
    if (Number.isFinite(maxWidth) && maxWidth > 0 && maxWidth <= 1320 && parentWidth - maxWidth > 48) return true;
    return parentWidth - width > 48 && width <= 1320;
  }

  function markFull(el) {
    if (!(el instanceof HTMLElement)) return;
    if (el === document.body || el === document.documentElement) return;
    if (el.classList.contains(HIDE_CLASS)) return;
    if (!needsWiden(el)) return;
    el.classList.add(FULL_CLASS);
  }

  function fitOverflowAncestors(start) {
    let node = start;
    for (let i = 0; i < 6 && node && node !== document.body && node !== document.documentElement; i += 1) {
      const parent = node.parentElement;
      if (!parent) break;
      const parentWidth = parent.clientWidth;
      if (parentWidth > 0 && node.getBoundingClientRect().width > parentWidth + 1) {
        node.classList.add(FIT_CLASS);
      }
      node = parent;
    }
  }

  function applySide(side) {
    if (!(side instanceof HTMLElement) || !side.isConnected) return;
    if (side.dataset.tmSideDone === '1') return;
    side.classList.add(HIDE_CLASS);
    const parent = side.parentElement;
    if (!parent || parent === document.body || parent === document.documentElement) {
      side.dataset.tmSideDone = '1';
      return;
    }
    if (parent.getBoundingClientRect().width < 240) return;
    side.dataset.tmSideDone = '1';
    markFull(parent);
    [...parent.children].forEach((child) => {
      if (child !== side) markFull(child);
    });
    let node = parent.parentElement;
    for (let i = 0; i < 4 && node && node !== document.body && node !== document.documentElement; i += 1) {
      markFull(node);
      node = node.parentElement;
    }
    fitOverflowAncestors(parent);
  }

  function isSideHeading(text) {
    if (text === '大家都在搜' || text === '创作中心') return true;
    return text.startsWith('创作中心') && text.length <= 12;
  }

  function columnRoot(el) {
    let node = el;
    for (let i = 0; i < 12 && node.parentElement; i += 1) {
      const parent = node.parentElement;
      if (parent === document.body || parent.id === 'root') break;
      const parentWidth = parent.getBoundingClientRect().width;
      const nodeWidth = node.getBoundingClientRect().width;
      if (nodeWidth < 180) return null;
      if (parentWidth >= nodeWidth + 100 && parentWidth > nodeWidth * 1.3) return node;
      node = parent;
    }
    return node;
  }

  function isRightColumn(el) {
    const rect = el.getBoundingClientRect();
    if (rect.width < 200 || rect.width > 480 || rect.height < 80) return false;
    return rect.left > window.innerWidth * 0.45;
  }

  function looksLikeSide(el) {
    const text = (el.innerText || '').slice(0, 800);
    let count = 0;
    for (const signal of SIGNALS) {
      if (text.includes(signal)) count += 1;
    }
    return count >= 2;
  }

  function scan(root) {
    if (!(root instanceof Element) || !root.isConnected) return;
    if (root.matches(HIDE_SELECTOR)) applySide(root);
    if (root.matches(SKIP_SELECTOR) || root.closest(SKIP_SELECTOR)) return;

    root.querySelectorAll(HIDE_SELECTOR).forEach(applySide);
    root.querySelectorAll('div, section, aside, h2, h3, header, span').forEach((el) => {
      if (el.childElementCount > 4) return;
      const text = (el.textContent || '').trim();
      if (!text || text.length > 16 || !isSideHeading(text)) return;
      if (el.closest(SKIP_SELECTOR)) return;
      const col = columnRoot(el);
      if (!col || col === root || !isRightColumn(col) || !looksLikeSide(col)) return;
      applySide(col);
    });
  }

  let timer = 0;
  const pending = new Set();

  function flush() {
    timer = 0;
    const nodes = [...pending];
    pending.clear();
    nodes.forEach((node) => scan(node));
  }

  function schedule(node) {
    if (!node || node.nodeType !== 1) return;
    pending.add(node);
    if (!timer) timer = window.setTimeout(flush, 80);
  }

  let observing = false;

  function start() {
    injectStyles();
    if (!document.body) return;
    scan(document.body);
    if (observing) return;
    observing = true;

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => schedule(node));
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  injectStyles();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
