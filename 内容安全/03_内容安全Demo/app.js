(function () {
  var current = document.body.getAttribute('data-page-key');
  if (!current || current === 'frontend-search') return;

  var header = document.querySelector('.header');
  var sidebar = document.querySelector('.sidebar');
  var breadcrumb = document.querySelector('.breadcrumb');
  if (!header || !sidebar) return;

  var iconDashboard = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/></svg>';
  var iconFolder = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M10 4l2 2h8c1.1 0 2 .9 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2h6z"/></svg>';
  var iconSearch = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16a6.471 6.471 0 0 0 4.23-1.57l.27.28v.79L19 20.49 20.49 19 15.5 14zM9.5 14A4.5 4.5 0 1 1 14 9.5 4.505 4.505 0 0 1 9.5 14z"/></svg>';
  var iconShield = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/></svg>';
  var iconArrow = '<svg class="arrow" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M7 10l5 5 5-5z"/></svg>';
  var iconHelp = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/></svg>';
  var iconUser = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';
  var iconLogo = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 3C9.24 3 7 5.24 7 8c0 2.34 1.66 4.32 3.91 4.77L11 22h2l.09-9.23C15.34 12.32 17 10.34 17 8c0-2.76-2.24-5-5-5zm0 8c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg>';

  var iconImage = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z"/></svg>';
  var iconTeam = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>';
  var iconChart = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M5 9.2h3V19H5V9.2zM10.6 5h2.8v14h-2.8V5zm5.6 8H19v6h-2.8v-6z"/></svg>';
  var iconGear = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>';

  var scopes = {
    site: { label: '英国伦敦中文站-新', home: '文章系统-列表.html' },
    system: { label: '系统管理', home: '敏感词库管理.html' }
  };

  var groups = [
    { id: 'column', scope: 'site', label: '栏目管理', icon: iconFolder, items: [
      { key: 'column-form', label: '栏目编辑', href: '栏目管理-新增编辑.html' }
    ]},
    { id: 'content', scope: 'site', label: '内容管理', icon: iconFolder, items: [
      { key: 'article-list', label: '文章系统', href: '文章系统-列表.html' },
      { key: 'article-form', label: '内容操作', href: '文章系统-新增编辑.html', hidden: true, under: 'article-list' },
      { key: 'audit', label: '内容审核', href: '内容审核.html' }
    ]},
    { id: 'site-conf', scope: 'site', label: '站点配置', icon: iconGear, items: [
      { key: 'site-watermark', label: '图片水印', href: '站点配置-图片水印.html' }
    ]},
    { id: 'site-res', scope: 'site', label: '资源库', icon: iconImage, items: [
      { key: 'resource', label: '资源库', href: '资源库.html' }
    ]},
    { id: 'safety', scope: 'system', label: '内容安全', icon: iconShield, items: [
      { key: 'words', label: '敏感词库管理', href: '敏感词库管理.html' },
      { key: 'word-logs', label: '敏感词命中日志', href: '敏感词命中日志.html' },
      { key: 'tamper', label: '防篡改监控', href: '防篡改监控.html' },
      { key: 'alert', label: '告警设置', href: '告警设置.html' }
    ]},
    { id: 'people', scope: 'system', label: '人员架构', icon: iconTeam, items: [
      { key: 'roles', label: '管理角色', href: '管理角色.html' }
    ]},
    { id: 'stats', scope: 'system', label: '统计与日志', icon: iconChart, items: [
      { key: 'antibot', label: '基础防刷', href: '基础防刷.html' }
    ]},
    { id: 'sysconf', scope: 'system', label: '系统配置', icon: iconGear, items: [
      { key: 'sys-watermark', label: '图片水印', href: '系统配置-图片水印.html' }
    ]},
    { id: 'sys-info', scope: 'system', label: '信息发布', icon: iconImage, items: [
      { key: 'sys-resource', label: '资源库', href: '资源库.html?scope=system' }
    ]}
  ];

  var pageMap = {};
  groups.forEach(function (group) {
    group.items.forEach(function (item) {
      pageMap[item.key] = {
        groupId: group.id,
        groupLabel: group.label,
        label: item.label,
        scope: group.scope,
        under: item.under
      };
    });
  });

  var currentMeta = pageMap[current] || { groupId: 'safety', groupLabel: '内容安全', label: document.title, scope: 'system' };
  var scope = currentMeta.scope;
  var other = scope === 'site' ? 'system' : 'site';

  header.innerHTML =
    '<div class="header-left">' +
      '<div class="logo">' + iconLogo + '</div>' +
      '<div class="logo-text">' +
        '<span class="logo-text-cn">景云信息发布系统</span>' +
        '<span class="logo-text-en">East Cloud Information</span>' +
      '</div>' +
    '</div>' +
    '<div class="header-center">' +
      '<div class="nav-btn">' + iconDashboard + '<span>' + scopes[scope].label + '</span></div>' +
      '<a class="nav-btn nav-switch" href="' + scopes[other].home + '"><span>切换到「' + scopes[other].label + '」</span></a>' +
      '<label class="header-search">' +
        iconSearch +
        '<input type="text" placeholder="搜索页面，回车跳转" id="navSearch">' +
      '</label>' +
    '</div>' +
    '<div class="header-right">' +
      '<a class="doc-link" href="原型首页.html">' + iconHelp + '<span>原型导航</span></a>' +
      '<div class="user-info">' + iconUser + '<span>超级管理员</span></div>' +
    '</div>';

  var sidebarHTML =
    '<a class="menu-item' + (current === 'prototype-home' ? ' active' : '') + '" href="原型首页.html">' +
      '<div class="menu-item-left">' + iconDashboard + '<span>工作台</span></div>' +
    '</a>';

  groups.filter(function (g) { return g.scope === scope; }).forEach(function (group, index) {
    var expanded = group.id === currentMeta.groupId;
    sidebarHTML +=
      '' +
      '<button class="menu-toggle' + (expanded ? ' active expanded' : '') + '" type="button" data-menu-toggle="' + group.id + '">' +
        '<div class="menu-item-left">' + group.icon + '<span>' + group.label + '</span></div>' +
        iconArrow +
      '</button>' +
      '<div class="submenu' + (expanded ? ' show' : '') + '" data-menu="' + group.id + '">';

    group.items.forEach(function (item) {
      if (item.hidden) return;
      var on = item.key === current || (pageMap[current] && pageMap[current].under === item.key);
      sidebarHTML +=
        '<a class="submenu-item' + (on ? ' active' : '') + '" href="' + item.href + '" data-nav-key="' + item.key + '">' +
          '<span>' + item.label + '</span>' +
        '</a>';
    });

    sidebarHTML += '</div>';
  });

  sidebar.innerHTML = sidebarHTML;

  sidebar.addEventListener('click', function (event) {
    var toggle = event.target.closest('[data-menu-toggle]');
    if (!toggle) return;

    var menuId = toggle.getAttribute('data-menu-toggle');
    var menu = sidebar.querySelector('[data-menu="' + menuId + '"]');
    if (!menu) return;

    var expanded = toggle.classList.contains('expanded');
    toggle.classList.toggle('expanded', !expanded);
    menu.classList.toggle('show', !expanded);
  });

  var navSearch = document.getElementById('navSearch');
  navSearch.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.isComposing) return;
    var q = navSearch.value.trim(); if (!q) return;
    var hit = null;
    groups.forEach(function (g) { g.items.forEach(function (it) { if (!hit && !it.hidden && (it.label + g.label).indexOf(q) > -1) hit = it; }); });
    if (hit) location.href = hit.href;
    else if (window.UI) UI.toast('没有找到「' + q + '」相关页面', 'warning');
  });

  if (breadcrumb) {
    breadcrumb.textContent = scopes[scope].label + ' / ' + currentMeta.groupLabel + ' / ' + currentMeta.label;
  }
})();
