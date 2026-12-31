// ==UserScript==
// @name         知乎极简模式
// @namespace    http://tampermonkey.net/
// @version      1.6.3
// @description  去掉回答作者信息、评论头像和标题粗体，标题字号与正文一致，操作和评论按钮改为正文样式的文本按钮，缩小相邻问题间距，正文段落间距和行距减少三分之一，隐藏回答页送礼与继续追问块
// @author       you
// @match        https://www.zhihu.com/*
// @match        https://zhihu.com/*
// @match        https://zhuanlan.zhihu.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const STYLE_ID = 'tm-zhihu-plain-style';
  const BAR_SELECTOR = '.ContentItem-actions, .RichContent-actions';

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const root = document.documentElement;
    if (!root) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .AnswerItem .Reward,
      .ContentItem .Reward {
        display: none !important;
      }

      .tm-zhihu-hide-extra {
        display: none !important;
      }

      .AnswerItem .ContentItem-meta,
      .ArticleItem .ContentItem-meta,
      .PinItem .ContentItem-meta,
      .ZVideoItem .ContentItem-meta {
        display: none !important;
      }

      .ContentItem-title,
      .ContentItem-title a,
      .QuestionHeader-title,
      .QuestionHeader-title a,
      .Post-Title,
      .Post-Title a {
        font-weight: 400 !important;
        font-size: var(--tm-title-size, var(--tm-body-size, 16px)) !important;
      }

      .ContentItem-title::before,
      .QuestionHeader-title::before,
      .Post-Title::before {
        content: none !important;
        display: none !important;
      }

      .tm-title-dot {
        display: inline !important;
        float: none !important;
        white-space: pre !important;
        font-weight: 400 !important;
      }

      .Topstory-mainColumn,
      .Topstory-content,
      .Topstory-mainColumn .List,
      .Topstory-content .List {
        gap: 0 !important;
        row-gap: 0 !important;
      }

      .TopstoryItem,
      .Topstory-mainColumn .Card,
      .Topstory-content .Card,
      .Topstory-mainColumn .List-item,
      .Topstory-content .List-item {
        margin-top: 0 !important;
        margin-bottom: 4px !important;
        padding-top: 0 !important;
        padding-bottom: 0 !important;
      }

      .TopstoryItem .ContentItem,
      .Topstory-mainColumn .Card .ContentItem,
      .Topstory-content .Card .ContentItem,
      .Topstory-mainColumn .List-item .ContentItem,
      .Topstory-content .List-item .ContentItem {
        padding-top: 8px !important;
        padding-bottom: 0 !important;
      }

      .ContentItem-actions,
      .RichContent-actions {
        --tm-body-size: 16px;
        --tm-body-weight: 400;
        --tm-body-style: normal;
        --tm-body-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", "Microsoft YaHei", sans-serif;
        --tm-body-line: 1.6;
        --tm-body-spacing: normal;
        --tm-body-color: #191b1f;
        display: flex !important;
        flex-flow: row wrap !important;
        align-items: baseline !important;
        justify-content: flex-start !important;
        column-gap: 1.25em !important;
        row-gap: 0.55em !important;
        height: auto !important;
        min-height: 0 !important;
        margin: 0 !important;
        padding: 0.8em 0 0.2em !important;
        border: none !important;
        background: transparent !important;
        box-shadow: none !important;
        font-size: var(--tm-body-size) !important;
        font-weight: var(--tm-body-weight) !important;
        font-style: var(--tm-body-style) !important;
        font-family: var(--tm-body-family) !important;
        line-height: var(--tm-body-line) !important;
        letter-spacing: var(--tm-body-spacing) !important;
        color: var(--tm-body-color) !important;
      }

      html[data-theme='dark'] .ContentItem-actions,
      html[data-theme='dark'] .RichContent-actions {
        --tm-body-color: #d3d3d3;
      }

      .ContentItem-actions::before,
      .RichContent-actions::before,
      .ContentItem-actions::after,
      .RichContent-actions::after {
        content: none !important;
        display: none !important;
      }

      .ContentItem-actions > span,
      .RichContent-actions > span {
        display: inline-flex !important;
        align-items: baseline !important;
        gap: 1.25em !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
        height: auto !important;
        min-height: 0 !important;
      }

      .ContentItem-actions button,
      .ContentItem-actions .Button,
      .RichContent-actions button,
      .RichContent-actions .Button {
        appearance: none !important;
        display: inline !important;
        position: static !important;
        width: auto !important;
        min-width: 0 !important;
        height: auto !important;
        min-height: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        border-radius: 0 !important;
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
        box-shadow: none !important;
        color: transparent !important;
        cursor: pointer !important;
        vertical-align: baseline !important;
        white-space: nowrap !important;
        text-shadow: none !important;
        transform: none !important;
        opacity: 1 !important;
        float: none !important;
        flex: none !important;
      }

      .ContentItem-actions .ContentItem-rightButton,
      .RichContent-actions .ContentItem-rightButton {
        margin-left: 0 !important;
        position: static !important;
        right: auto !important;
      }

      .ContentItem-actions button:hover,
      .ContentItem-actions button:active,
      .ContentItem-actions button:focus,
      .ContentItem-actions .Button:hover,
      .ContentItem-actions .Button:active,
      .ContentItem-actions .Button:focus,
      .ContentItem-actions .VoteButton.is-active,
      .ContentItem-actions .is-active,
      .RichContent-actions button:hover,
      .RichContent-actions button:active,
      .RichContent-actions button:focus,
      .RichContent-actions .Button:hover,
      .RichContent-actions .Button:active,
      .RichContent-actions .Button:focus,
      .RichContent-actions .VoteButton.is-active,
      .RichContent-actions .is-active {
        background: transparent !important;
        background-color: transparent !important;
        border-color: transparent !important;
        color: transparent !important;
        box-shadow: none !important;
      }

      .ContentItem-actions button svg,
      .ContentItem-actions .Button svg,
      .ContentItem-actions button .Zi,
      .ContentItem-actions button .ZDI,
      .ContentItem-actions .Button .Zi,
      .ContentItem-actions .Button .ZDI,
      .RichContent-actions button svg,
      .RichContent-actions .Button svg,
      .RichContent-actions button .Zi,
      .RichContent-actions button .ZDI,
      .RichContent-actions .Button .Zi,
      .RichContent-actions .Button .ZDI {
        display: none !important;
      }

      .ContentItem-actions [role='menu'] svg,
      .ContentItem-actions .Popover-content svg,
      .ContentItem-actions .Menu svg,
      .RichContent-actions [role='menu'] svg,
      .RichContent-actions .Popover-content svg,
      .RichContent-actions .Menu svg {
        display: inline-block !important;
      }

      .ContentItem-actions button[data-tm-label],
      .ContentItem-actions .Button[data-tm-label],
      .RichContent-actions button[data-tm-label],
      .RichContent-actions .Button[data-tm-label] {
        font-size: 0 !important;
        line-height: 0 !important;
      }

      .ContentItem-actions button[data-tm-label]::before,
      .ContentItem-actions .Button[data-tm-label]::before,
      .RichContent-actions button[data-tm-label]::before,
      .RichContent-actions .Button[data-tm-label]::before {
        content: none !important;
        display: none !important;
      }

      .ContentItem-actions button[data-tm-label]::after,
      .ContentItem-actions .Button[data-tm-label]::after,
      .RichContent-actions button[data-tm-label]::after,
      .RichContent-actions .Button[data-tm-label]::after {
        content: attr(data-tm-label) !important;
        display: inline !important;
        position: static !important;
        width: auto !important;
        height: auto !important;
        max-width: none !important;
        min-width: 0 !important;
        top: auto !important;
        right: auto !important;
        bottom: auto !important;
        left: auto !important;
        transform: none !important;
        border: 0 !important;
        font-size: var(--tm-body-size) !important;
        font-weight: var(--tm-body-weight) !important;
        font-style: var(--tm-body-style) !important;
        font-family: var(--tm-body-family) !important;
        line-height: var(--tm-body-line) !important;
        letter-spacing: var(--tm-body-spacing) !important;
        color: var(--tm-body-color) !important;
        text-decoration: none !important;
        white-space: nowrap !important;
        pointer-events: none !important;
      }

      .ContentItem-actions button[data-tm-label]:hover::after,
      .ContentItem-actions .Button[data-tm-label]:hover::after,
      .ContentItem-actions button[data-tm-label]:focus-visible::after,
      .ContentItem-actions .Button[data-tm-label]:focus-visible::after,
      .RichContent-actions button[data-tm-label]:hover::after,
      .RichContent-actions .Button[data-tm-label]:hover::after,
      .RichContent-actions button[data-tm-label]:focus-visible::after,
      .RichContent-actions .Button[data-tm-label]:focus-visible::after {
        color: var(--tm-body-color) !important;
        text-decoration: underline !important;
      }

      .Comments-container .Avatar,
      .Comments-container .CommentItem-avatar,
      .Comments-container .CommentEditor-avatar,
      .CommentList .Avatar,
      .CommentList .CommentItem-avatar,
      .CommentItem .Avatar,
      .CommentItem-avatar,
      .CommentItem-avatarWrapper,
      .CommentEditor .Avatar,
      .CommentEditor-avatar,
      .NestComment .Avatar,
      .CommentItemV2 .Avatar,
      [class*='CommentItem'] [class*='avatar' i],
      [class*='CommentEditor'] [class*='avatar' i],
      [class*='CommentItem'] .Avatar,
      [class*='CommentEditor'] .Avatar {
        display: none !important;
      }

      button[data-tm-kind='reply'],
      button[data-tm-kind='like'],
      button[data-tm-kind='expand-inline'],
      button[data-tm-kind='expand-proxy'],
      [role='button'][data-tm-kind='reply'],
      [role='button'][data-tm-kind='like'],
      [role='button'][data-tm-kind='expand-inline'],
      [role='button'][data-tm-kind='expand-proxy'] {
        appearance: none !important;
        display: inline !important;
        position: static !important;
        width: auto !important;
        min-width: 0 !important;
        height: auto !important;
        min-height: 0 !important;
        margin: 0 0 0 calc(var(--tm-body-size, 16px) * 1) !important;
        padding: 0 !important;
        border: 0 !important;
        border-radius: 0 !important;
        background: transparent !important;
        background-image: none !important;
        box-shadow: none !important;
        color: transparent !important;
        cursor: pointer !important;
        vertical-align: baseline !important;
        white-space: nowrap !important;
        font-size: 0 !important;
        line-height: 0 !important;
        transform: none !important;
        opacity: 1 !important;
      }

      button[data-tm-kind='reply'] svg,
      button[data-tm-kind='like'] svg,
      button[data-tm-kind='expand-inline'] svg,
      button[data-tm-kind='expand-proxy'] svg,
      button[data-tm-kind='reply'] .Zi,
      button[data-tm-kind='like'] .Zi,
      button[data-tm-kind='expand-inline'] .Zi,
      button[data-tm-kind='expand-proxy'] .Zi,
      button[data-tm-kind='reply'] .ZDI,
      button[data-tm-kind='like'] .ZDI,
      button[data-tm-kind='expand-inline'] .ZDI,
      button[data-tm-kind='expand-proxy'] .ZDI {
        display: none !important;
      }

      button[data-tm-kind='reply']::before,
      button[data-tm-kind='like']::before,
      button[data-tm-kind='expand-inline']::before,
      button[data-tm-kind='expand-proxy']::before,
      button[data-tm-kind='reply']::after,
      button[data-tm-kind='like']::after,
      button[data-tm-kind='expand-inline']::after,
      button[data-tm-kind='expand-proxy']::after {
        content: attr(data-tm-label) !important;
        display: inline !important;
        font-size: var(--tm-body-size, 16px) !important;
        font-weight: var(--tm-body-weight, 400) !important;
        font-style: var(--tm-body-style, normal) !important;
        font-family: var(--tm-body-family, inherit) !important;
        line-height: var(--tm-body-line, 1.6) !important;
        letter-spacing: var(--tm-body-spacing, normal) !important;
        color: var(--tm-body-color, #191b1f) !important;
        text-decoration: none !important;
        pointer-events: none !important;
      }

      button[data-tm-kind='reply']::before,
      button[data-tm-kind='like']::before,
      button[data-tm-kind='expand-inline']::before,
      button[data-tm-kind='expand-proxy']::before {
        content: none !important;
        display: none !important;
      }

      button[data-tm-kind='like'],
      [role='button'][data-tm-kind='like'] {
        margin-left: 0 !important;
      }

      button[data-tm-kind='like']::after,
      [role='button'][data-tm-kind='like']::after {
        margin-left: 0.9em !important;
      }

      .Comments-container .CommentItem-author,
      .Comments-container .UserLink-link,
      .CommentList .CommentItem-author,
      .CommentList .UserLink-link,
      .CommentItem .UserLink-link,
      .CommentItem-author,
      .NestComment .UserLink-link,
      [class*='CommentItem'] [class*='author' i],
      [class*='CommentItem'] [class*='Author'],
      [class*='CommentItem'] [class*='userName' i],
      [class*='CommentItem'] [class*='UserName'] {
        font-weight: 400 !important;
      }

      [data-tm-name]::before {
        content: "• ";
        font-weight: 400 !important;
      }

      .Comments-container .CommentList,
      .CommentList,
      .NestComment-list,
      .Comments-container [class*='List'] {
        gap: 0 !important;
        row-gap: 0 !important;
      }

      .Comments-container .CommentItem,
      .CommentList > .CommentItem,
      .CommentList > .NestComment,
      .CommentList > div,
      .NestComment,
      .CommentItemV2,
      [data-tm-comment] {
        margin-top: 0 !important;
        margin-bottom: 0 !important;
        padding-top: 2px !important;
        padding-bottom: 0 !important;
      }

      button[data-tm-kind='reply']:hover::after,
      button[data-tm-kind='like']:hover::after,
      button[data-tm-kind='expand-inline']:hover::after,
      button[data-tm-kind='expand-proxy']:hover::after,
      button[data-tm-kind='reply']:focus-visible::after,
      button[data-tm-kind='like']:focus-visible::after,
      button[data-tm-kind='expand-inline']:focus-visible::after,
      button[data-tm-kind='expand-proxy']:focus-visible::after {
        color: var(--tm-body-color, #191b1f) !important;
        text-decoration: underline !important;
      }

      button[data-tm-kind='expand'] {
        position: absolute !important;
        width: 1px !important;
        height: 1px !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow: hidden !important;
        clip: rect(0, 0, 0, 0) !important;
        clip-path: inset(50%) !important;
        white-space: nowrap !important;
        border: 0 !important;
        pointer-events: none !important;
      }
    `;
    root.appendChild(style);
  }

  function classText(el) {
    return (el && el.getAttribute && el.getAttribute('class')) || '';
  }

  function visibleText(el) {
    let text = '';
    for (const node of el.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent;
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.matches('svg, style, script, button, .Button, [role="button"]')) continue;
        const cls = classText(node);
        if (/\bZi\b|\bZDI\b/.test(cls)) continue;
        const inner = visibleText(node);
        if (!inner) continue;
        if (text && !/\s$/.test(text) && !/^\s/.test(inner)) text += ' ';
        text += inner;
      }
    }
    return text.replace(/[\u200b\u200c\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();
  }

  function iconHint(btn) {
    let hint = '';
    btn.querySelectorAll('svg, .Zi, .ZDI').forEach((el) => {
      hint += ` ${classText(el)} ${el.getAttribute('aria-label') || ''}`;
    });
    return hint;
  }

  function classify(btn, text, aria, icon) {
    if (
      btn.hasAttribute('data-zop-retract-question') ||
      btn.classList.contains('ContentItem-rightButton') ||
      text === '收起' ||
      aria === '收起'
    ) {
      return 'collapse';
    }

    const ariaHead = aria.replace(/[，,].*$/, '');
    if (/反对/.test(ariaHead) || btn.classList.contains('VoteButton--down') || /TriangleDown|ArrowDown|Downvote|Oppose/.test(icon)) {
      return 'down';
    }
    if (/赞同/.test(ariaHead) || btn.classList.contains('VoteButton--up') || /TriangleUp|Upvote/.test(icon)) {
      return 'up';
    }
    if (/评论/.test(aria) || /评论/.test(text) || /Comment|Chatbubble|ChatBubble/.test(icon)) return 'comment';
    if (/收藏/.test(aria) || /(?:Zi|ZDI)--Star|Bookmark|Collect/.test(icon)) return 'collect';
    if (/喜欢|感谢/.test(aria) || /(?:Zi|ZDI)--Heart/.test(icon)) return 'like';
    if (/分享/.test(aria) || /分享/.test(text) || /(?:Zi|ZDI)--Share/.test(icon)) return 'share';
    if (/更多/.test(aria) || /Dots|Ellipsis|(?:Zi|ZDI)--More/.test(icon)) return 'more';
    return 'other';
  }

  function labelFor(kind, text) {
    switch (kind) {
      case 'up':
        return text || '赞同';
      case 'down':
        if (!text || text === '反对') return '反对';
        return text.startsWith('反对') ? text : `反对 ${text}`;
      case 'comment':
        return text || '评论';
      case 'collect':
        if (!text) return '收藏';
        if (text.includes('收藏')) return text;
        return `收藏 ${text}`;
      case 'like':
        if (!text) return '喜欢';
        if (text.includes('喜欢') || text.includes('感谢')) return text;
        return `喜欢 ${text}`;
      case 'share':
        return text || '分享';
      case 'collapse':
        return '收起';
      case 'more':
        return '更多';
      default:
        return text;
    }
  }

  function findRichText(bar) {
    const scope = bar.closest('.RichContent, .ContentItem, .Post-content, .QuestionAnswer-content, article') || document;
    const nodes = scope.querySelectorAll('.RichText, .ztext, .CopyrightRichText-richText');
    for (const node of nodes) {
      if (node.closest(BAR_SELECTOR)) continue;
      return node;
    }
    return null;
  }

  function setProp(el, name, value) {
    if (!value) return;
    if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value);
  }

  const REGION_RE = /^(?:IP\s*属地\s*)?(北京|天津|上海|重庆|河北|山西|内蒙古|辽宁|吉林|黑龙江|江苏|浙江|安徽|福建|江西|山东|河南|湖北|湖南|广东|广西|海南|四川|贵州|云南|西藏|陕西|甘肃|青海|宁夏|新疆|香港|澳门|台湾|海外)$/;
  let expandSeq = 0;

  function publishBodyVars(cs) {
    const root = document.documentElement;
    setProp(root, '--tm-body-size', cs.fontSize);
    setProp(root, '--tm-body-weight', cs.fontWeight);
    setProp(root, '--tm-body-style', cs.fontStyle);
    setProp(root, '--tm-body-family', cs.fontFamily);
    setProp(root, '--tm-body-line', cs.lineHeight);
    setProp(root, '--tm-body-spacing', cs.letterSpacing);
    setProp(root, '--tm-body-color', cs.color);
  }

  function usedFontSize(el) {
    if (!el) return '';
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    const textNode = walker.nextNode();
    const host = (textNode && textNode.parentElement) || el;
    const size = getComputedStyle(host).fontSize;
    return size && size !== '0px' ? size : '';
  }

  function addTitleDot(title) {
    if (title.querySelector('.tm-title-dot')) return;
    let host = title;
    while (host.children.length === 1) {
      const hasText = [...host.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim());
      if (hasText) break;
      host = host.children[0];
    }
    if (host.querySelector('.tm-title-dot')) return;
    const dot = document.createElement('span');
    dot.className = 'tm-title-dot';
    dot.textContent = '• ';
    host.insertBefore(dot, host.firstChild);
    if (host !== title) {
      host.style.setProperty('display', 'inline', 'important');
      host.style.setProperty('width', 'auto', 'important');
      host.style.setProperty('-webkit-box-orient', 'horizontal', 'important');
      host.style.setProperty('-webkit-line-clamp', 'unset', 'important');
    }
  }

  function syncTitleSize() {
    const titles = document.querySelectorAll('.ContentItem-title, .QuestionHeader-title, .Post-Title');
    titles.forEach((title) => {
      const scope = title.closest('.ContentItem, .Post-content, .Question-main, .List-item, .Card, article') || document;
      const bodies = scope.querySelectorAll('.RichText, .ztext, .CopyrightRichText-richText');
      let size = '';
      for (const node of bodies) {
        if (title.contains(node) || node.closest(BAR_SELECTOR)) continue;
        if (node.closest('.Comments-container, .CommentList, [data-tm-comment]')) continue;
        if (!(node.textContent || '').trim()) continue;
        size = usedFontSize(node);
        if (size) break;
      }
      if (size) {
        setProp(title, '--tm-title-size', size);
        setProp(title, 'font-size', size);
        title.querySelectorAll('a').forEach((link) => setProp(link, 'font-size', size));
      }
      addTitleDot(title);
    });

    const nodes = document.querySelectorAll('.RichText, .ztext, .CopyrightRichText-richText');
    for (const node of nodes) {
      if (node.closest(BAR_SELECTOR) || node.closest('.Comments-container, .CommentList')) continue;
      if (!(node.textContent || '').trim()) continue;
      const cs = getComputedStyle(node);
      if (!cs.fontSize || cs.fontSize === '0px') continue;
      publishBodyVars(cs);
      return;
    }
  }

  function syncBodyStyle(bar) {
    const rich = findRichText(bar);
    if (!rich) return;
    const cs = getComputedStyle(rich);
    publishBodyVars(cs);
    setProp(bar, '--tm-body-size', cs.fontSize);
    setProp(bar, '--tm-body-weight', cs.fontWeight);
    setProp(bar, '--tm-body-style', cs.fontStyle);
    setProp(bar, '--tm-body-family', cs.fontFamily);
    setProp(bar, '--tm-body-line', cs.lineHeight);
    setProp(bar, '--tm-body-spacing', cs.letterSpacing);
    setProp(bar, '--tm-body-color', cs.color);
  }

  function isMenuButton(btn) {
    return !!btn.closest('.Popover-content, .Menu, [role="menu"]');
  }

  function applyBar(bar) {
    if (!(bar instanceof Element) || !bar.isConnected) return;
    syncBodyStyle(bar);

    bar.querySelectorAll('button, a.Button, .Button, [role="button"]').forEach((btn) => {
      if (btn.closest(BAR_SELECTOR) !== bar) return;
      if (isMenuButton(btn)) return;
      if (btn.getAttribute('aria-hidden') === 'true') return;

      const text = visibleText(btn);
      const aria = (btn.getAttribute('aria-label') || '').trim();
      const kind = classify(btn, text, aria, iconHint(btn));
      const label = labelFor(kind, text);
      if (!label) return;
      if (btn.dataset.tmLabel !== label) btn.dataset.tmLabel = label;
    });
  }

  function isDateLine(text) {
    return /^(\d{4}[-/.])?\d{1,2}[-/.]\d{1,2}(\s+\d{1,2}:\d{2})?(\s*·\s*.+)?$/.test(text)
      || /^(刚刚|昨天|前天|\d+\s*(秒|分钟|小时|天)前)(\s*·\s*.+)?$/.test(text);
  }

  function commentKind(btn) {
    if (btn.dataset.tmKind === 'expand-proxy') return '';
    const text = visibleText(btn);
    const aria = (btn.getAttribute('aria-label') || '').trim();
    const icon = iconHint(btn);
    if (/展开(其他)?\s*[\d.]+\s*万?\s*条回复|展开更多回复|收起回复|查看全部回复/.test(text)) return 'expand';
    if (text === '回复' || aria === '回复') return 'reply';
    if (/赞|喜欢|感谢/.test(aria) || /Heart|Like/.test(icon)) return 'like';
    if (/^\d+(\.\d+)?\s*万?$/.test(text)) return 'like';
    return '';
  }

  function commentLabel(kind, text) {
    if (kind === 'reply') return '回复';
    if (kind === 'expand') return text.replace(/\s+/g, ' ').trim();
    if (!text || text === '赞' || text === '喜欢') return '赞';
    if (text.startsWith('赞') || text.startsWith('喜欢')) return text;
    return `赞 ${text}`;
  }

  function findCommentRoots() {
    const selector = '.Comments-container, .CommentList, .CommentListV2';
    const marked = [...document.querySelectorAll(selector)];
    if (marked.length) {
      return marked.filter((el) => !marked.some((other) => other !== el && other.contains(el)));
    }

    const roots = new Set();
    document.querySelectorAll('button, .Button, [role="button"]').forEach((btn) => {
      if (visibleText(btn) !== '回复') return;
      if (btn.closest(BAR_SELECTOR)) return;
      let node = btn.parentElement;
      for (let i = 0; i < 14 && node && node !== document.body; i += 1) {
        if ((node.innerText || '').includes('条评论')) {
          roots.add(node);
          return;
        }
        node = node.parentElement;
      }
    });
    return [...roots].filter((el) => ![...roots].some((other) => other !== el && el.contains(other)));
  }

  function isAvatarBox(el) {
    if (!el || el.nodeType !== 1) return false;
    if ((el.innerText || '').trim().length >= 2) return false;
    if (el.querySelectorAll('img').length > 1) return false;
    if (el.querySelector('input, textarea, button, select, [contenteditable="true"], .Editable, .InputLike, .DraftEditor-root')) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width > 84 || rect.height > 84) return false;
    return true;
  }

  function hideAvatars(root) {
    root.querySelectorAll('img').forEach((img) => {
      if (img.dataset.tmAvatarHidden === '1') return;
      const cls = `${classText(img)} ${classText(img.parentElement)}`;
      const rect = img.getBoundingClientRect();
      const small = rect.width >= 12 && rect.width <= 56 && rect.height >= 12 && rect.height <= 56;
      const inPeopleLink = !!img.closest('a[href*="/people/"]');
      if (!/Avatar|avatar/i.test(cls) && !(small && inPeopleLink)) return;

      let wrapper = img;
      const parent = img.parentElement;
      if (parent && parent !== root && isAvatarBox(parent)) {
        wrapper = parent;
        const grand = parent.parentElement;
        if (grand && grand !== root && isAvatarBox(grand)) {
          wrapper = grand;
        }
      }
      wrapper.style.setProperty('display', 'none', 'important');
      const body = wrapper.nextElementSibling;
      if (body) {
        const gap = parseFloat(getComputedStyle(body).marginLeft) || 0;
        if (gap >= 20) body.style.setProperty('margin-left', '0', 'important');
        const parent = wrapper.parentElement;
        if (parent && getComputedStyle(parent).display === 'grid') {
          parent.style.setProperty('grid-template-columns', '1fr', 'important');
          parent.style.setProperty('column-gap', '0', 'important');
        }
      }
      img.dataset.tmAvatarHidden = '1';
    });
  }

  function findIpNear(btn) {
    let scope = btn.parentElement;
    for (let depth = 0; depth < 6 && scope; depth += 1) {
      let region = null;
      let dateHost = null;
      scope.querySelectorAll('span, time, em, i, div').forEach((el) => {
        if (el.contains(btn) || btn.contains(el) || el.querySelector('button, img, svg')) return;
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!text || text.length > 40 || el.children.length > 4) return;
        if (el.children.length === 0 && REGION_RE.test(text)) region = el;
        if (isDateLine(text) && text.includes('·') && (!dateHost || dateHost.contains(el))) dateHost = el;
      });
      if (region || dateHost) return region || dateHost;
      scope = scope.parentElement;
    }
    return null;
  }

  function plainCommentButton(btn, kind, label) {
    if (btn.dataset.tmKind !== kind) btn.dataset.tmKind = kind;
    if (btn.dataset.tmLabel !== label) btn.dataset.tmLabel = label;
  }

  function placeExpand(btn, label) {
    if (!btn.dataset.tmExpandId) {
      expandSeq += 1;
      btn.dataset.tmExpandId = String(expandSeq);
    }
    const id = btn.dataset.tmExpandId;
    const proxy = document.querySelector(`button[data-tm-for="${id}"]`);
    if (proxy && proxy.isConnected) {
      plainCommentButton(proxy, 'expand-proxy', label);
      if (btn.dataset.tmKind !== 'expand') btn.dataset.tmKind = 'expand';
      return;
    }

    const ip = findIpNear(btn);
    if (!ip) {
      plainCommentButton(btn, 'expand-inline', label);
      return;
    }

    const created = document.createElement('button');
    created.type = 'button';
    created.dataset.tmFor = id;
    created.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const source = document.querySelector(`[data-tm-expand-id="${id}"]`);
      if (source) source.click();
    });
    const region = REGION_RE.test((ip.textContent || '').replace(/\s+/g, '').trim());
    if (region) ip.after(created);
    else ip.appendChild(created);
    plainCommentButton(created, 'expand-proxy', label);
    if (btn.dataset.tmKind !== 'expand') btn.dataset.tmKind = 'expand';
  }

  function isReplyControl(el) {
    if (!el || el.nodeType !== 1) return false;
    const kind = el.dataset.tmKind;
    if (kind === 'expand' || kind === 'expand-proxy' || kind === 'expand-inline' || kind === 'like') return false;
    if (kind === 'reply') return true;
    const aria = (el.getAttribute('aria-label') || '').trim();
    return visibleText(el) === '回复' || aria === '回复';
  }

  function commentBlocks(root) {
    const blocks = new Set();
    root.querySelectorAll('button, .Button, [role="button"]').forEach((btn) => {
      if (!isReplyControl(btn)) return;
      let node = btn;
      while (node.parentElement && node.parentElement !== root && root.contains(node.parentElement)) {
        const parent = node.parentElement;
        let replies = 0;
        parent.querySelectorAll('button, .Button, [role="button"]').forEach((el) => {
          if (isReplyControl(el)) replies += 1;
        });
        if (replies > 1) break;
        node = parent;
      }
      if (node && node !== root) blocks.add(node);
    });
    return blocks;
  }

  function markName(el) {
    if (!el || el.closest('.RichText, .ztext, button, [data-tm-kind]')) return false;
    if (el.closest('[data-tm-name]') || el.querySelector('[data-tm-name]')) return true;
    el.dataset.tmName = '1';
    el.style.setProperty('font-weight', '400', 'important');
    return true;
  }

  function unboldNames(block) {
    let named = false;
    block.querySelectorAll('a[href*="/people/"], a[href*="/org/"], .UserLink-link, .CommentItem-author, [class*="author" i], [class*="UserName"], [class*="userName"]').forEach((el) => {
      if (el.querySelector('img')) return;
      const text = (el.textContent || '').trim();
      if (!text || text.length > 40) return;
      if (markName(el)) named = true;
    });
    if (named) return;
    const nodes = block.querySelectorAll('a, span, strong, b');
    for (const el of nodes) {
      if (el.closest('.RichText, .ztext, button, [data-tm-kind]')) continue;
      if (el.querySelector('button, img, .RichText, .ztext')) continue;
      const text = (el.textContent || '').trim();
      if (!text || text.length > 32) continue;
      const weight = getComputedStyle(el).fontWeight;
      const n = parseInt(weight, 10);
      if (weight !== 'bold' && !(n >= 600)) continue;
      markName(el);
      break;
    }
  }

  function shrinkBox(el) {
    if (!el || el.nodeType !== 1 || el.dataset.tmKind) return;
    const insideText = el.closest('.RichText, .ztext, .CommentRichText');
    if (insideText && insideText !== el) return;
    const cs = getComputedStyle(el);
    if (parseFloat(cs.marginTop) > 2) el.style.setProperty('margin-top', '0', 'important');
    if (parseFloat(cs.marginBottom) > 2) el.style.setProperty('margin-bottom', '0', 'important');
    if (parseFloat(cs.paddingTop) > 2) el.style.setProperty('padding-top', '0', 'important');
    if (parseFloat(cs.paddingBottom) > 2) el.style.setProperty('padding-bottom', '0', 'important');
    if ((cs.display === 'flex' || cs.display === 'grid') && parseFloat(cs.rowGap) > 2) {
      el.style.setProperty('row-gap', '2px', 'important');
    }
    if (!(el.innerText || '').trim() && !el.querySelector('img, svg, button, input, textarea') && parseFloat(cs.height) > 8) {
      el.style.setProperty('height', '0', 'important');
      el.style.setProperty('min-height', '0', 'important');
    }
  }

  function tightenComments(root) {
    const parents = new Set();
    commentBlocks(root).forEach((block) => {
      block.dataset.tmComment = '1';
      shrinkBox(block);
      block.querySelectorAll('div, section, article, ul, li, p').forEach((el) => {
        if (block.contains(el)) shrinkBox(el);
      });
      let parent = block.parentElement;
      while (parent && parent !== root && root.contains(parent)) {
        shrinkBox(parent);
        parents.add(parent);
        parent = parent.parentElement;
      }
      if (block.parentElement) parents.add(block.parentElement);
      unboldNames(block);
    });
    parents.forEach((parent) => {
      parent.style.setProperty('gap', '0px', 'important');
      parent.style.setProperty('row-gap', '2px', 'important');
    });
    shrinkBox(root);
  }

  function applyComments() {
    const roots = findCommentRoots();
    roots.forEach((root) => {
      hideAvatars(root);
      root.querySelectorAll('button, .Button, [role="button"]').forEach((btn) => {
        if (btn.closest(BAR_SELECTOR) || isMenuButton(btn)) return;
        const kind = commentKind(btn);
        if (!kind) return;
        const label = commentLabel(kind, visibleText(btn));
        if (!label) return;
        if (kind === 'expand') {
          placeExpand(btn, label);
          return;
        }
        plainCommentButton(btn, kind, label);
      });
      tightenComments(root);
    });

    document.querySelectorAll('button[data-tm-for]').forEach((proxy) => {
      const source = document.querySelector(`[data-tm-expand-id="${proxy.dataset.tmFor}"]`);
      if (!source || !source.isConnected) proxy.remove();
    });
  }

  function tightenParagraphSpacing() {
    document.querySelectorAll('.RichText, .ztext, .CopyrightRichText-richText').forEach((box) => {
      if (box.closest('.Comments-container, .CommentList, [data-tm-comment], ' + BAR_SELECTOR)) return;
      const blocks = [...box.querySelectorAll('p, li, blockquote')];
      const targets = blocks.length ? blocks : [box];
      targets.forEach((el) => {
        if (el.dataset.tmSpaced === '1') return;
        const cs = getComputedStyle(el);
        const fontSize = parseFloat(cs.fontSize) || 0;
        const lineHeight = parseFloat(cs.lineHeight) || 0;
        const marginTop = parseFloat(cs.marginTop) || 0;
        const marginBottom = parseFloat(cs.marginBottom) || 0;
        if (lineHeight && fontSize) {
          const leading = Math.max(0, lineHeight - fontSize);
          el.style.setProperty('line-height', `${fontSize + (leading * 2) / 3}px`, 'important');
        }
        el.style.setProperty('margin-top', `${(marginTop * 2) / 3}px`, 'important');
        el.style.setProperty('margin-bottom', `${(marginBottom * 2) / 3}px`, 'important');
        el.dataset.tmSpaced = '1';
      });
    });
  }

  function hideAnswerExtras() {
    document.querySelectorAll('h3').forEach((heading) => {
      if (!heading.closest('.RichContent')) return;
      if ((heading.textContent || '').trim() !== '继续追问') return;
      const header = heading.parentElement;
      if (!header || !(header.textContent || '').includes('由知乎直答提供')) return;
      const block = header.parentElement;
      if (!block || block === document.body) return;
      if (!block.classList.contains('tm-zhihu-hide-extra')) block.classList.add('tm-zhihu-hide-extra');
    });
  }

  function applyAll() {
    syncTitleSize();
    document.querySelectorAll(BAR_SELECTOR).forEach(applyBar);
    applyComments();
    tightenParagraphSpacing();
    hideAnswerExtras();
  }

  let timer = 0;
  const pending = new Set();

  function flush() {
    timer = 0;
    const nodes = [...pending];
    pending.clear();
    const bars = new Set();
    nodes.forEach((node) => {
      if (!node || !node.isConnected) return;
      const host = node.nodeType === 1 ? node : node.parentElement;
      if (!host || !host.closest) return;
      const direct = host.closest(BAR_SELECTOR);
      if (direct) bars.add(direct);
      if (host.querySelectorAll) {
        host.querySelectorAll(BAR_SELECTOR).forEach((bar) => bars.add(bar));
      }
    });
    syncTitleSize();
    bars.forEach(applyBar);
    applyComments();
    tightenParagraphSpacing();
    hideAnswerExtras();
  }

  function schedule(node) {
    pending.add(node);
    if (!timer) timer = window.setTimeout(flush, 60);
  }

  let observing = false;

  function start() {
    injectStyles();
    if (!document.body) return;
    applyAll();
    if (observing) return;
    observing = true;

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'characterData') {
          schedule(mutation.target);
          continue;
        }
        schedule(mutation.target);
        mutation.addedNodes.forEach((node) => schedule(node));
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  injectStyles();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
