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
  var iconChevron = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M7 10l5 5 5-5z"/></svg>';
  var iconLogo = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 3C9.24 3 7 5.24 7 8c0 2.34 1.66 4.32 3.91 4.77L11 22h2l.09-9.23C15.34 12.32 17 10.34 17 8c0-2.76-2.24-5-5-5zm0 8c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg>';

  var groups = [
    {
      id: 'content',
      label: '内容管理',
      icon: iconFolder,
      items: [
        { key: 'category-list', label: '栏目管理', href: '栏目管理-列表.html' },
        { key: 'category-form', label: '栏目新增/编辑', href: '栏目管理-新增编辑.html' },
        { key: 'article-list', label: '文章管理', href: '文章管理-列表.html' },
        { key: 'article-form', label: '文章新增/编辑', href: '文章管理-新增编辑.html' }
      ]
    },
    {
      id: 'search',
      label: '搜索管理',
      icon: iconSearch,
      items: [
        { key: 'search-overview', label: '搜索概览', href: '搜索管理-概览.html' },
        { key: 'search-config', label: '搜索配置', href: '搜索管理-搜索配置.html' },
        { key: 'index-management', label: '索引管理', href: '搜索管理-索引管理.html' },
        { key: 'synonyms', label: '同义词管理', href: '搜索管理-同义词管理.html' },
        { key: 'correction', label: '搜索纠错管理', href: '搜索管理-搜索纠错管理.html' },
        { key: 'search-logs', label: '搜索日志', href: '搜索管理-搜索日志.html' },
        { key: 'zero-result', label: '零结果统计', href: '搜索管理-零结果统计.html' },
        { key: 'hot-words', label: '热门搜索词', href: '搜索管理-热门搜索词.html' }
      ]
    },
    {
      id: 'safety',
      label: '内容安全',
      icon: iconShield,
      items: [
        { key: 'sensitive-words', label: '敏感词规则中心', href: '平台级-敏感词规则中心.html' },
        { key: 'sensitive-logs', label: '内容敏感词命中日志', href: '平台级-内容敏感词命中日志.html' }
      ]
    }
  ];

  var pageMap = {};
  groups.forEach(function (group) {
    group.items.forEach(function (item) {
      pageMap[item.key] = {
        groupId: group.id,
        groupLabel: group.label,
        label: item.label
      };
    });
  });

  var currentMeta = pageMap[current] || {
    groupId: 'search',
    groupLabel: '系统管理',
    label: document.title.replace(' - ES 搜索改版原型', '')
  };

  header.innerHTML =
    '<div class="header-left">' +
      '<div class="logo">' + iconLogo + '</div>' +
      '<div class="logo-text">' +
        '<span class="logo-text-cn">景云信息发布系统</span>' +
        '<span class="logo-text-en">East Cloud Information</span>' +
      '</div>' +
    '</div>' +
    '<div class="header-center">' +
      '<div class="nav-btn">' + iconDashboard + '<span>系统管理</span></div>' +
      '<label class="header-search">' +
        iconSearch +
        '<input type="text" placeholder="搜索页面、功能、日志" readonly>' +
        iconChevron +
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

  groups.forEach(function (group, index) {
    var expanded = group.id === currentMeta.groupId;
    sidebarHTML +=
      (index === 2 ? '<div class="divider"></div>' : '') +
      '<button class="menu-toggle' + (expanded ? ' active expanded' : '') + '" type="button" data-menu-toggle="' + group.id + '">' +
        '<div class="menu-item-left">' + group.icon + '<span>' + group.label + '</span></div>' +
        iconArrow +
      '</button>' +
      '<div class="submenu' + (expanded ? ' show' : '') + '" data-menu="' + group.id + '">';

    group.items.forEach(function (item) {
      sidebarHTML +=
        '<a class="submenu-item' + (item.key === current ? ' active' : '') + '" href="' + item.href + '" data-nav-key="' + item.key + '">' +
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

  if (breadcrumb) {
    breadcrumb.textContent = '系统管理 / ' + currentMeta.groupLabel + ' / ' + currentMeta.label;
  }
})();
