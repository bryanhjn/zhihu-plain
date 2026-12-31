// ==UserScript==
// @name         知乎信息流去广告
// @namespace    http://tampermonkey.net/
// @version      1.1.0
// @description  去掉首页信息流和问题详情页里的广告卡片
// @author       you
// @match        https://www.zhihu.com/*
// @match        https://zhihu.com/*
// @match        https://zhuanlan.zhihu.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const STYLE_ID = 'tm-zhihu-feed-ad-style';

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const root = document.documentElement;
    if (!root) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .TopstoryItem--advertCard,
      .TopstoryItem:has(.TopstoryItem-advertButton),
      .TopstoryItem:has([data-zop*='"type":"advert"']),
      .TopstoryItem:has([data-zop*='"type": "advert"']),
      [class*="pc-article-answer"] {
        display: none !important;
      }
    `;
    root.appendChild(style);
  }

  function isAdvertZop(el) {
    return /"type"\s*:\s*"advert"/i.test(el.getAttribute('data-zop') || '');
  }

  function isAd(card) {
    if (card.classList.contains('TopstoryItem--advertCard')) return true;
    if (card.querySelector('.TopstoryItem-advertButton')) return true;
    if (isAdvertZop(card)) return true;
    const marked = card.querySelectorAll('[data-zop]');
    for (const el of marked) {
      if (isAdvertZop(el)) return true;
    }
    return false;
  }

  function removeCard(card) {
    if (!(card instanceof Element) || !card.isConnected) return;
    const listItem = card.closest('.List-item');
    if (listItem && listItem !== card && listItem.querySelectorAll('.TopstoryItem').length <= 1) {
      listItem.remove();
      return;
    }
    card.remove();
  }

  function collect(node, bucket) {
    if (!node || node.nodeType !== 1) return;
    const direct = node.matches('.TopstoryItem') ? node : node.closest('.TopstoryItem');
    if (direct && isAd(direct)) bucket.add(direct);
    node.querySelectorAll('.TopstoryItem').forEach((card) => {
      if (isAd(card)) bucket.add(card);
    });
  }

  let timer = 0;
  const pending = new Set();

  function flush() {
    timer = 0;
    const bucket = new Set();
    pending.forEach((node) => collect(node, bucket));
    pending.clear();
    bucket.forEach(removeCard);
  }

  function schedule(node) {
    if (!node || node.nodeType !== 1) return;
    pending.add(node);
    if (!timer) timer = window.setTimeout(flush, 60);
  }

  let observing = false;

  function start() {
    injectStyles();
    if (!document.body) return;
    const bucket = new Set();
    collect(document.body, bucket);
    bucket.forEach(removeCard);
    if (observing) return;
    observing = true;

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        schedule(mutation.target);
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
