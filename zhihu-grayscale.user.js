// ==UserScript==
// @name         知乎黑白界面
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  将知乎整页界面变为黑白
// @author       you
// @match        https://www.zhihu.com/*
// @match        https://zhihu.com/*
// @match        https://zhuanlan.zhihu.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const STYLE_ID = 'tm-zhihu-grayscale-style';
  const LAYER_ID = 'tm-zhihu-grayscale';

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${LAYER_ID} {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        margin: 0;
        padding: 0;
        border: 0;
        pointer-events: none;
        background: rgba(128, 128, 128, 0.01);
        backdrop-filter: grayscale(1);
        -webkit-backdrop-filter: grayscale(1);
      }
      :fullscreen,
      dialog[open],
      dialog[open]::backdrop,
      [popover]:popover-open {
        filter: grayscale(1) !important;
        -webkit-filter: grayscale(1) !important;
      }
    `;
    document.documentElement.appendChild(style);
  }

  function injectLayer() {
    if (document.getElementById(LAYER_ID)) return;

    const layer = document.createElement('div');
    layer.id = LAYER_ID;
    layer.setAttribute('aria-hidden', 'true');
    document.documentElement.appendChild(layer);
  }

  function mount() {
    if (!document.documentElement) return;
    injectStyles();
    injectLayer();
  }

  mount();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  }

  const observer = new MutationObserver(mount);
  observer.observe(document.documentElement, { childList: true });
})();
