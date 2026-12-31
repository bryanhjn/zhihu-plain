// ==UserScript==
// @name         知乎悬浮收起按钮
// @namespace    http://tampermonkey.net/
// @version      1.1.1
// @description  在知乎右下角悬浮「收起」按钮，小窗口看不到底部操作栏时也能一键收起当前回答
// @author       you
// @match        https://www.zhihu.com/*
// @match        https://zhihu.com/*
// @match        https://zhuanlan.zhihu.com/*
// @run-at       document-end
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const BTN_ID = 'tm-zhihu-float-collapse-btn';
  const STYLE_ID = 'tm-zhihu-float-collapse-style';
  const TOAST_ID = 'tm-zhihu-float-collapse-toast';

  const COLLAPSE_SELECTORS = [
    '.ContentItem-rightButton[data-zop-retract-question]',
    '[data-zop-retract-question]',
    '.ContentItem-rightButton',
  ];

  const CARD_SELECTORS = [
    '.List-item',
    '.Card.AnswerCard',
    '.Card.TopstoryItem',
    '.QuestionAnswer-content',
    '.ContentItem.AnswerItem',
    '.ContentItem.ArticleItem',
    '.Post-content',
  ].join(', ');

  let toastTimer = 0;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${BTN_ID} {
        position: fixed;
        right: 16px;
        bottom: 20px;
        z-index: 2147483646;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        height: 36px;
        padding: 0 14px 0 12px;
        margin: 0;
        border: 1px solid rgba(0, 0, 0, 0.08);
        border-radius: 18px;
        background: #fff;
        color: #1772f6;
        font-size: 14px;
        font-weight: 500;
        font-family: inherit;
        line-height: 1;
        white-space: nowrap;
        cursor: pointer;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        box-shadow: 0 4px 16px rgba(18, 18, 18, 0.16);
        transition: background 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
      }
      #${BTN_ID}:hover {
        background: #f0f6ff;
        box-shadow: 0 6px 18px rgba(18, 18, 18, 0.2);
        transform: translateY(-1px);
      }
      #${BTN_ID}:active {
        transform: scale(0.96);
      }
      #${BTN_ID} svg {
        width: 14px;
        height: 14px;
        flex-shrink: 0;
      }
      #${TOAST_ID} {
        position: fixed;
        left: 50%;
        bottom: 72px;
        z-index: 2147483647;
        transform: translateX(-50%);
        padding: 8px 14px;
        border-radius: 8px;
        background: rgba(18, 18, 18, 0.78);
        color: #fff;
        font-size: 13px;
        line-height: 1.4;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.2s ease;
      }
      #${TOAST_ID}.is-show {
        opacity: 1;
      }
      html[data-theme="dark"] #${BTN_ID},
      html[data-theme="dark"] body #${BTN_ID} {
        background: #1e1e1e;
        color: #5b9aff;
        border-color: rgba(255, 255, 255, 0.12);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
      }
      html[data-theme="dark"] #${BTN_ID}:hover {
        background: #2a2a2a;
      }
    `;
    document.documentElement.appendChild(style);
  }

  function normalizeText(el) {
    return ((el && el.textContent) || '').replace(/\s+/g, '');
  }

  function isCollapseButton(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.hasAttribute('data-zop-retract-question')) return true;

    const text = normalizeText(el);
    if (!text.includes('收起')) return false;
    if (text.includes('评论') || text.includes('全部')) return false;
    return text === '收起' || el.classList.contains('ContentItem-rightButton');
  }

  function pickCollapseButton(root) {
    if (!root || !root.querySelector) return null;

    for (const selector of COLLAPSE_SELECTORS) {
      const nodes = root.querySelectorAll(selector);
      for (const node of nodes) {
        if (isCollapseButton(node)) return node;
      }
    }

    const buttons = root.querySelectorAll('button, a.Button, span.Button');
    for (const btn of buttons) {
      if (isCollapseButton(btn)) return btn;
    }
    return null;
  }

  function uniqueCards() {
    const nodes = [...document.querySelectorAll(CARD_SELECTORS)];
    return nodes.filter((el) => !nodes.some((other) => other !== el && other.contains(el)));
  }

  function cardVisibleOverlap(el) {
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const vw = window.innerWidth || document.documentElement.clientWidth;
    const top = Math.max(rect.top, 0);
    const bottom = Math.min(rect.bottom, vh);
    const left = Math.max(rect.left, 0);
    const right = Math.min(rect.right, vw);
    return Math.max(0, bottom - top) * Math.max(0, right - left);
  }

  /**
   * 仅在用户点击悬浮按钮时查找原生「收起」。
   * 不扫描、不改写知乎底部操作栏，避免干扰其原有显示逻辑。
   */
  function findCurrentCollapseButton() {
    const cards = uniqueCards();
    const readLine = (window.innerHeight || document.documentElement.clientHeight) * 0.4;
    let best = null;
    let bestScore = -1;

    for (const card of cards) {
      const overlap = cardVisibleOverlap(card);
      if (overlap <= 0) continue;

      const btn = pickCollapseButton(card);
      if (!btn) continue;

      const rect = card.getBoundingClientRect();
      const onReadLine = rect.top <= readLine && rect.bottom >= readLine;
      const score = (onReadLine ? 1e9 : 0) + overlap;
      if (score > bestScore) {
        bestScore = score;
        best = btn;
      }
    }

    return best;
  }

  function showToast(message) {
    let toast = document.getElementById(TOAST_ID);
    if (!toast) {
      toast = document.createElement('div');
      toast.id = TOAST_ID;
      document.documentElement.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-show');
    }, 1600);
  }

  function clickNative(el) {
    if (!el) return;
    try {
      el.click();
    } catch (_) {
      el.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          view: window,
        })
      );
    }
  }

  function collapseCurrent() {
    const nativeBtn = findCurrentCollapseButton();
    if (nativeBtn) {
      clickNative(nativeBtn);
      return;
    }
    showToast('当前没有可收起的回答');
  }

  function createButton() {
    if (document.getElementById(BTN_ID)) return;

    const btn = document.createElement('button');
    btn.id = BTN_ID;
    btn.type = 'button';
    btn.title = '收起当前回答';
    btn.setAttribute('aria-label', '收起当前回答');
    btn.innerHTML =
      '<span>收起</span>' +
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M6 15l6-6 6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';

    btn.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
        event.stopPropagation();
        collapseCurrent();
      },
      true
    );

    btn.addEventListener('mousedown', (event) => {
      event.stopPropagation();
    });

    (document.body || document.documentElement).appendChild(btn);
  }

  function ensureButton() {
    injectStyles();
    createButton();
  }

  function start() {
    ensureButton();
    let lastUrl = location.href;
    window.setInterval(() => {
      if (location.href !== lastUrl) lastUrl = location.href;
      if (!document.getElementById(BTN_ID)) ensureButton();
    }, 800);
  }

  if (document.body) {
    start();
  } else {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  }
})();
