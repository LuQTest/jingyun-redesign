// 二期识别设置：列表页沿用一期填写式（含链接过滤）；文章页升级为网页点选（多版式、扩大、去掉多余部分）。无自动识别。
(function () {
  var C = Collect, db = C.db, $ = function (id) { return document.getElementById(id); };
  var FIELDS = [['title', '标题'], ['body', '正文'], ['time', '发布时间'], ['source', '内容来源']];
  var NON_PAGE_EXT = /\.(?:jpg|jpeg|png|gif|webp|svg|bmp|ico|pdf|doc|docx|xls|xlsx|ppt|pptx|zip|rar|7z|tar|gz|mp3|mp4|avi|mov)(?:[?#]|$)/i;
  var host, urls, rules, rule, url, active, past, saved, hasList = false, showArt = true, needNow = { list: false, title: true, body: true }, listDirty = false;
  var JUNK = '<div class="x-share">分享到：微信　微博　复制链接</div>', READ = '<div class="x-read"><b>推荐阅读</b><br>签证预约改期操作说明<br>护照有效期要求说明</div>', AD = '<div class="x-ad">广告推广：一站式加急代办咨询 · 点击了解详情</div>';

  function sampleListHtml() {
    var src = host && host.indexOf('news.example.com') > -1 ? '示例新闻网' : '示例政策网';
    return '<!DOCTYPE html>\n<html lang="zh-CN">\n<head><meta charset="utf-8"><title>' + src + ' - 通知公告列表</title></head>\n<body>\n' +
      '  <header class="site-nav"><a href="/">首页</a> <a href="/about.html">关于我们</a></header>\n' +
      '  <section class="news-list-wrap">\n' +
      '    <ul class="art-list">\n' +
      '      <li><a href="/notice/20261128-01.html" title="关于2026年冬季签证中心窗口服务时间调整的通知">关于2026年冬季签证中心窗口服务...</a><span>2026-11-28</span></li>\n' +
      '      <li><a href="/notice/20261127-02.html">冬季探亲与商务签证递交材料清单更新</a><span>2026-11-27</span></li>\n' +
      '      <li><a href="/notice/20261126-03.html">伦敦签证中心新增工作日线上咨询时段</a><span>2026-11-26</span></li>\n' +
      '      <li><a href="/notice/20261125-04.html">护照照片规格与生物信息采集注意事项</a><span>2026-11-25</span></li>\n' +
      '      <li><a href="/notice/20261124-05.html">关于领事认证及公证材料补充说明的…</a><span>2026-11-24</span></li>\n' +
      '      <li><a href="/notice/more.html">更多 &gt;&gt;</a></li>\n' +
      '      <li><a href="/notice/20261128-01.html" title="关于2026年冬季签证中心窗口服务时间调整的通知">关于2026年冬季签证中心窗口服务...</a></li>\n' +
      '      <li><a href="/files/guide.pdf">下载办事指南 PDF</a></li>\n' +
      '      <li><a href="javascript:void(0)">打印本页</a></li>\n' +
      '    </ul>\n' +
      '  </section><!-- /news-list-wrap -->\n' +
      '  <div class="pager"><a href="?page=1">1</a> <a href="?page=2">2</a> <a href="?page=2">下一页</a></div>\n' +
      '  <script>window.__xssListTest = true;</script>\n</body>\n</html>';
  }

  function sliceBetween(html, start, end) {
    if (!start || !end) return { ok: false, val: '', why: '请同时填写开始标记和结束标记' };
    var i = html.indexOf(start);
    if (i < 0) return { ok: false, val: '', why: '未找到开始标记' };
    var from = i + start.length;
    var j = html.indexOf(end, from);
    if (j < 0) return { ok: false, val: '', why: '开始标记之后未找到结束标记' };
    var raw = html.slice(from, j).trim();
    if (!raw) return { ok: false, val: '', why: '标记之间内容为空' };
    return { ok: true, val: raw, why: '' };
  }

  function modeOf(cfg, key) { return (cfg && cfg.modes && cfg.modes[key]) || 'text'; }

  function listFilled(cfg) {
    if (!cfg) return false;
    return modeOf(cfg, 'list') === 'regex' ? !!(cfg.listRe || '').trim() : !!(cfg.listStart && cfg.listEnd);
  }

  // 服务端用线性时间正则引擎（如 RE2），不支持零宽断言和反向引用；Demo 按同样限制校验
  function compileRe(src) {
    var s = (src || '').trim();
    if (!s) return { err: '请填写正则' };
    if (/\(\?<?[=!]|\\[1-9]/.test(s)) return { err: '正则写法有误：不支持零宽断言和反向引用' };
    var flags = 's';
    if (s.indexOf('(?i)') === 0) { s = s.slice(4); flags += 'i'; }
    try { return { re: new RegExp(s, flags) }; } catch (e) { return { err: '正则写法有误：' + e.message }; }
  }

  function regexSlice(html, src) {
    var c = compileRe(src);
    if (c.err) return { ok: false, val: '', why: c.err };
    var m = c.re.exec(html);
    if (!m) return { ok: false, val: '', why: '正则未匹配到内容' };
    var raw = (m.length > 1 && m[1] != null ? m[1] : m[0]).trim();
    if (!raw) return { ok: false, val: '', why: '正则匹配到的内容为空' };
    return { ok: true, val: raw, why: '' };
  }

  var LIST_ITEMS = ['list', 'inc', 'exc', 'next'];
  function itemEl(key) { return document.querySelector('#kListPanel .m-item[data-item="' + key + '"]'); }
  function uiMode(key) {
    var on = itemEl(key).querySelector('.m-mode .on');
    return on ? on.getAttribute('data-m') : 'text';
  }
  function setMode(key, m) {
    var el = itemEl(key);
    el.querySelectorAll('.m-mode button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === m); });
    var txt = el.querySelector('[data-text]'), re = el.querySelector('[data-re]');
    if (txt && re) { txt.hidden = m === 'regex'; re.hidden = m !== 'regex'; return; }
    var input = el.querySelector('input');
    input.placeholder = input.getAttribute(m === 'regex' ? 'data-ph-re' : 'data-ph-text');
  }

  function readListCfg() {
    if (!hasList) return null;
    var modes = {};
    LIST_ITEMS.forEach(function (k) { modes[k] = uiMode(k); });
    return {
      modes: modes,
      listRe: $('kListRe').value,
      listUrl: $('kListUrl').value.trim(),
      listStart: $('kListS').value,
      listEnd: $('kListE').value,
      urlInclude: $('kUrlInc').value,
      urlExclude: $('kUrlExc').value,
      nextText: $('kNextText').value.trim()
    };
  }

  function testListCfg() {
    var cfg = readListCfg();
    var box = $('kListRes');
    if (!cfg) return { ok: true };
    if (!/^https?:\/\//i.test(cfg.listUrl)) {
      box.className = 'k-list-res err'; box.hidden = false;
      box.textContent = '请填写以 http:// 或 https:// 开头的示例列表页网址';
      return { ok: false };
    }
    try {
      if (new URL(cfg.listUrl).host.toLowerCase() !== host.toLowerCase()) {
        box.className = 'k-list-res err'; box.hidden = false;
        box.textContent = '示例列表页网址须与当前域名（' + host + '）一致';
        return { ok: false };
      }
    } catch (_) {
      box.className = 'k-list-res err'; box.hidden = false;
      box.textContent = '示例列表页网址格式不正确';
      return { ok: false };
    }
    var html = sampleListHtml();
    var area = modeOf(cfg, 'list') === 'regex' ? regexSlice(html, cfg.listRe) : sliceBetween(html, cfg.listStart, cfg.listEnd);
    var links = [], filtered = [], seen = new Set();
    var incRe = modeOf(cfg, 'inc') === 'regex' && cfg.urlInclude.trim() ? compileRe(cfg.urlInclude) : null;
    var excRe = modeOf(cfg, 'exc') === 'regex' && cfg.urlExclude.trim() ? compileRe(cfg.urlExclude) : null;
    if (incRe && incRe.err) area = { ok: false, why: '链接须包含：' + incRe.err };
    else if (excRe && excRe.err) area = { ok: false, why: '链接不包含：' + excRe.err };
    if (area.ok) {
      var doc = new DOMParser().parseFromString(area.val, 'text/html');
      doc.querySelectorAll('a[href]').forEach(function (a) {
        var rawHref = (a.getAttribute('href') || '').trim();
        if (!rawHref || /^(javascript:|mailto:|tel:|#)/i.test(rawHref)) return;
        var abs = '';
        try { abs = new URL(rawHref, cfg.listUrl).href; } catch (_) { return; }
        if (!/^https?:\/\//i.test(abs) || NON_PAGE_EXT.test(abs)) return;
        if (seen.has(abs)) return;
        seen.add(abs);
        var titleAttr = (a.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
        var text = titleAttr || a.textContent.replace(/\s+/g, ' ').trim() || abs;
        var truncated = /(?:\u2026|\.\.\.)$/.test(text);
        var reasons = [];
        if (incRe) { if (!incRe.re.test(abs)) reasons.push('不匹配须包含的正则「' + cfg.urlInclude + '」'); }
        else if (cfg.urlInclude && abs.indexOf(cfg.urlInclude) < 0) reasons.push('不含须包含的文字「' + cfg.urlInclude + '」');
        if (excRe) { if (excRe.re.test(abs)) reasons.push('匹配不包含的正则「' + cfg.urlExclude + '」'); }
        else if (cfg.urlExclude && abs.indexOf(cfg.urlExclude) >= 0) reasons.push('含不包含的文字「' + cfg.urlExclude + '」');
        if (reasons.length) { filtered.push({ text: text, url: abs, why: reasons.join('、') }); return; }
        links.push({ text: text, url: abs, truncated: truncated });
      });
    }
    var nextUrl = '', nextErr = '';
    var nextRe = modeOf(cfg, 'next') === 'regex' && cfg.nextText ? compileRe(cfg.nextText) : null;
    if (nextRe && nextRe.err) nextErr = nextRe.err;
    if (cfg.nextText && !nextErr) {
      var fullDoc = new DOMParser().parseFromString(html, 'text/html');
      var found = Array.from(fullDoc.querySelectorAll('a[href]')).find(function (a) {
        var txt = a.textContent.trim();
        return nextRe ? nextRe.re.test(txt) : txt === cfg.nextText;
      });
      if (found) {
        try {
          var r = new URL((found.getAttribute('href') || '').trim(), cfg.listUrl).href;
          if (/^https?:\/\//i.test(r)) nextUrl = r;
        } catch (_) {}
      }
    }
    var ok = area.ok && links.length > 0 && !nextErr;
    box.className = 'k-list-res' + (ok ? '' : ' err');
    box.hidden = false;
    var fltHtml = filtered.length
      ? '<details><summary>已过滤 ' + filtered.length + ' 条（点击展开查看原因）</summary><ul>' +
        filtered.map(function (f) { return '<li>' + UI.esc(f.text) + ' <span class="cell-muted">' + UI.esc(f.url) + '</span><span class="m-filter-why">' + UI.esc(f.why) + '</span></li>'; }).join('') +
        '</ul></details>' : '';
    var nextLine = nextErr
      ? '<div style="margin-top:4px;color:#cf1322;">下一页：' + UI.esc(nextErr) + '</div>'
      : '<div class="cell-muted" style="margin-top:4px;">下一页：' + (cfg.nextText ? (nextUrl ? UI.esc(nextUrl) : '未找到' + (nextRe ? '匹配正则' : '') + '「' + UI.esc(cfg.nextText) + '」') : '未设置') + '</div>';
    if (!area.ok) {
      box.innerHTML = '未取到列表区域：' + UI.esc(area.why) + nextLine;
    } else if (!links.length) {
      box.innerHTML = '未取到文章：' + (filtered.length ? '列表区域链接经条件过滤后剩余 0 篇' : '列表区域内未找到任何有效文章链接') + fltHtml + nextLine;
    } else {
      var hasTrunc = links.some(function (l) { return l.truncated; });
      box.innerHTML = '<div>共找到 <b>' + links.length + '</b> 篇，已过滤 <b>' + filtered.length + '</b> 条</div><ol>' +
        links.slice(0, 10).map(function (l) { return '<li>' + UI.esc(l.text) + (l.truncated ? ' <span class="mini-tag orange">可能被截断</span>' : '') + ' <span class="cell-muted">' + UI.esc(l.url) + '</span></li>'; }).join('') +
        '</ol>' + (hasTrunc ? '<div style="color:#d46b08;margin-top:4px;">列表标题可能不完整，可改用采集正文</div>' : '') + fltHtml + nextLine;
    }
    return { ok: ok, cfg: cfg, links: links, nextErr: nextErr };
  }

  function renderListSrc() {
    var raw = sampleListHtml();
    var q = $('kListSrcSearch').value;
    var pre = $('kListSrcPre');
    if (!q) { pre.textContent = raw; $('kListSrcCount').textContent = '共 ' + raw.split('\n').length + ' 行（纯文本只读）'; return; }
    var parts = raw.split(q);
    $('kListSrcCount').textContent = parts.length > 1 ? '找到 ' + (parts.length - 1) + ' 处匹配' : '未找到匹配内容';
    pre.innerHTML = parts.map(UI.esc).join('<mark class="src-hl">' + UI.esc(q) + '</mark>');
  }

  function pageHtml(u) {
    var t = UI.esc(C.titleOf(u));
    if (C.alt(u)) {
      var raw = C.article(t, 'alt'), p1 = raw.split('<h4>办理中</h4>'), p2 = p1[1].split('<h4>办理后</h4>');
      return '<div class="b-wrap"><div class="b-title">' + t + '</div><div class="b-date">2026年11月24日</div><div class="b-main"><div class="b-sec1">' + p1[0] + '</div>' + AD + '<div class="b-sec2"><h4>办理中</h4>' + p2[0] + '</div>' + JUNK + '<div class="b-sec3"><h4>办理后</h4>' + p2[1] + '</div></div><div class="b-from">来源：示例专题网</div></div>';
    }
    return '<div class="a-nav">首页　政策　服务　新闻</div><div class="a-cols"><div class="a-wrap"><div class="a-title">' + t + '</div><div class="a-meta"><span class="a-time">发布时间：2026-11-26 10:20</span><span class="a-update">更新时间：2026-11-30 18:05</span><span class="a-source">来源：' + (/policy/.test(u) ? '示例政策网' : '示例新闻网') + '</span></div>' +
      '<div class="a-body">' + JUNK + C.article(t) + READ + '</div></div><div class="a-side">相关阅读<br>签证申请表填写指引<br>护照有效期要求说明<br>家庭团聚签证材料清单</div></div><div class="a-foot">联系我们　网站地图</div>';
  }
  function grab(u, r) {
    var d = document.createElement('template'); d.innerHTML = pageHtml(u); d = d.content;
    var v = {}, skip = r.skip || [];
    FIELDS.forEach(function (f) {
      var e = r[f[0]] && d.querySelector('.' + r[f[0]]);
      if (e && f[0] === 'body') skip.forEach(function (c) { e.querySelectorAll('.' + c).forEach(function (x) { x.remove(); }); });
      v[f[0]] = e ? e.textContent.trim() : '';
    });
    var m = v.time.match(/(\d{4})\D(\d{1,2})\D(\d{1,2})日?(\s+\d{2}:\d{2})?/);
    v.time = m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) + (m[4] || ' 00:00') : '';
    v.source = v.source.replace(/^来源：/, '');
    return v;
  }
  function users() { return db.tasks.filter(function (t) { return t.urls.some(function (u) { return C.host(u) === host; }); }); }
  function hits(u, r) { var v = grab(u, r); return v.title && v.body; }
  function ruleOf(u) { return u === url && rule ? rule : rules.filter(function (r) { return hits(u, r); })[0]; }
  function note(u, r) {
    var v = grab(u, r);
    return !v.title ? '未识别到标题' : !v.body ? '未识别到正文' : r.time && !v.time ? '未识别到发布时间' : r.source && !v.source ? '未识别到内容来源' : '';
  }
  function item(u, r) {
    var v = r ? grab(u, r) : {}, bad = r ? note(u, r) : '未识别到正文';
    return '<div class="k-item' + (u === url ? ' on' : '') + '" data-u="' + UI.esc(u) + '" title="' + UI.esc(u) + '"><div class="k-t">' + UI.esc(v.title || u) + '</div>' +
      '<div class="dot-status ' + (bad ? (r && hits(u, r) ? 'warn' : 'err') : 'ok') + '">' + (bad || '已识别') + '</div></div>';
  }
  function draw(move) {
    $('kUndo').classList.toggle('disabled', !past.length);
    var none = urls.filter(function (u) { return !ruleOf(u); }), groups = rules.length > 1 || none.length;
    $('kList').innerHTML = rules.map(function (r, k) {
      return (groups ? '<div class="k-group"><span>版式 ' + (k + 1) + '</span>' + (rules.length > 1 ? '<span class="text-link danger" data-del="' + k + '">删除</span>' : '') + '</div>' : '') +
        urls.filter(function (u) { return ruleOf(u) === r; }).map(function (u) { return item(u, r); }).join('');
    }).join('') + (none.length ? '<div class="k-group"><span>未识别</span></div>' + none.map(function (u) { return item(u); }).join('') : '');
    $('kAddr').textContent = $('kAddr').href = url;
    $('kPage').innerHTML = pageHtml(url);
    if (rule) FIELDS.forEach(function (f) {
      var e = rule[f[0]] && $('kPage').querySelector('.' + rule[f[0]]); if (!e) return;
      e.classList.add('k-hit');
      if (f[0] !== active) return e.setAttribute('data-k', f[1]);
      e.classList.add('k-on');
      e.insertAdjacentHTML('afterbegin', '<span class="k-dock"><span class="k-tool">' + f[1] + (f[0] === 'body' && e.parentNode.id !== 'kPage' ? '<b data-a="up">扩大</b>' : '') + '</span></span>');
      if (f[0] === 'body') (rule.skip || []).forEach(function (c) { e.querySelectorAll('.' + c).forEach(function (x) { x.classList.add('k-skip'); }); });
    });
    var on = $('kPage').querySelector('.k-on');
    if (move && on) {
      if (on.offsetHeight < $('kPage').clientHeight) on.scrollIntoView({ block: 'nearest' });
      else $('kPage').scrollTop += on.getBoundingClientRect().top - $('kPage').getBoundingClientRect().top - 60;
    }
    var got = rule ? grab(url, rule) : {};
    $('kFields').innerHTML = !rule ? (rules.length < 5 ? '<button class="btn primary" data-new>为这篇设置新版式</button>' : '<div class="cell-muted">最多 5 个版式</div>') : FIELDS.map(function (f, k) {
      var v = got[f[0]], set = rule[f[0]];
      return '<div class="k-field' + (f[0] === active ? ' on' : '') + '" data-f="' + f[0] + '"><div class="k-name"><span>' + (req(f[0]) ? '<span class="form-required">*</span>' : '') + f[1] + '</span>' + (!req(f[0]) && set ? '<span class="text-link" data-clear="' + f[0] + '">清除</span>' : '') + '</div>' +
        '<div class="k-val' + (v ? '' : ' none') + '">' + (v ? UI.esc(v) : set ? '未识别到' : req(f[0]) ? '请在网页中点选' : '未设置，不采集') + '</div></div>';
    }).join('') + (rules.length < 5 && rules.some(function (r) { return r !== rule || urls.length > 1; }) && rule.title && rule.body ? '<span class="text-link" data-split>为这篇设置新版式</span>' : '');
  }
  // 标题、正文必填；自动发布 + 采集正文的任务发布时间也必填
  function req(key) { return key === 'title' || key === 'body' || (key === 'time' && !!needNow.time); }
  function drop() { var l = rules.filter(function (r) { return r.title && r.body; }); if (l.length) rules = l; }
  function pick(u) { drop(); rule = null; url = u; rule = ruleOf(u) || null; focus(); }
  function focus() { active = rule && !rule.title ? 'title' : rule && !grab(url, rule).body ? 'body' : 'title'; $('kPage').scrollTop = 0; draw(true); }
  function create(r) { mark(); rules.splice(rule ? rules.indexOf(rule) : rules.length, 0, r); rule = r; focus(); }
  function mark() { past.push(JSON.stringify({ rules: rules, n: rules.indexOf(rule), url: url, active: active })); }
  $('kUndo').onclick = function () {
    if (!past.length) return;
    var o = JSON.parse(past.pop()), moved = o.url !== url;
    rules = o.rules; rule = rules[o.n] || null; url = o.url; active = o.active; if (moved) $('kPage').scrollTop = 0; draw(moved);
  };

  $('kViewListSrc').onclick = function () {
    var show = $('kListSrcWrap').hidden;
    $('kListSrcWrap').hidden = !show;
    $('kViewListSrc').textContent = show ? '收起列表页源代码' : '查看列表页源代码';
    if (show) renderListSrc();
  };
  $('kListSrcSearch').oninput = renderListSrc;
  $('kTryListBtn').onclick = function () { testListCfg(); };
  ['kListUrl', 'kListS', 'kListE', 'kListRe', 'kUrlInc', 'kUrlExc', 'kNextText'].forEach(function (id) {
    $(id).oninput = function () { listDirty = true; };
  });
  $('kListPanel').addEventListener('click', function (e) {
    var btn = e.target.closest('.m-mode button');
    if (!btn || btn.classList.contains('on')) return;
    setMode(btn.closest('.m-item').getAttribute('data-item'), btn.getAttribute('data-m'));
    listDirty = true;
  });

  $('kList').onclick = function (e) {
    var d = e.target.getAttribute('data-del'), x = e.target.closest('[data-u]');
    if (d !== null) { mark(); rules.splice(+d, 1); return pick(url); }
    if (x && x.getAttribute('data-u') !== url) pick(x.getAttribute('data-u'));
  };
  $('kForm').onsubmit = function (e) {
    e.preventDefault();
    var l = $('kNew').value.trim(), u;
    try { u = new URL(l); if (!/^https?:$/.test(u.protocol)) throw 0; } catch (x) { return UI.toast('网址格式不正确', 'warning'); }
    if (u.host !== host) return UI.toast('只能添加 ' + host + ' 的文章', 'warning');
    var had = urls.filter(function (x) { return C.norm(x) === C.norm(l); })[0];
    if (!had && urls.length >= 10) return UI.toast('最多 10 篇文章', 'warning');
    if (!had) urls.push(l);
    $('kNew').value = ''; pick(had || l);
    var on = $('kList').querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  function target(el) {
    var own = el.closest('#kPage [class]'); if (!own) return null;
    if (active !== 'body') return own;
    for (var x = el; x && x.id !== 'kPage'; x = x.parentNode) if (x.querySelectorAll(':scope > p, :scope > h4, :scope > figure').length > 1) return x;
    return own;
  }
  function part(el) {
    var b = active === 'body' && rule.body && $('kPage').querySelector('.' + rule.body), x = el.closest('#kPage [class]');
    return b && x && x !== b && b.contains(x) && /^x-/.test(x.classList[0]) ? x : null;
  }
  function hover(el) {
    $('kPage').querySelectorAll('.k-hover, .k-cut').forEach(function (x) { x.classList.remove('k-hover', 'k-cut'); });
    if (!rule || !el || el.closest('.k-tool')) return;
    var c = part(el), t = c || target(el); if (!t || t.classList.contains('k-on')) return;
    t.classList.add(c ? 'k-cut' : 'k-hover');
  }
  $('kPage').onmouseover = function (e) { hover(e.target); };
  $('kPage').onmouseleave = function () { hover(null); };
  $('kPage').onclick = function (e) {
    if (!rule) return;
    hover(null);
    if (e.target.getAttribute('data-a') === 'up') { mark(); rule.body = $('kPage').querySelector('.' + rule.body).parentNode.classList[0]; return draw(); }
    if (e.target.closest('.k-tool')) return;
    var c = part(e.target), t = target(e.target);
    if (c) {
      mark(); var k = c.classList[0], l = rule.skip || [];
      rule.skip = l.indexOf(k) < 0 ? l.concat(k) : l.filter(function (x) { return x !== k; });
      return draw();
    }
    if (!t || rule[active] === t.classList[0]) return;
    mark(); rule[active] = t.classList[0]; if (active === 'body') rule.skip = []; draw();
  };
  $('kFields').onclick = function (e) {
    var c = e.target.getAttribute('data-clear'), f = e.target.closest('[data-f]');
    if (e.target.hasAttribute('data-new')) return create({ title: '', body: '', time: '', source: '' });
    if (e.target.hasAttribute('data-split')) return create({ title: '', body: '', time: '', source: '' });
    if (c) { mark(); rule[c] = ''; active = c; return draw(); }
    if (f) { active = f.getAttribute('data-f'); draw(true); }
  };
  function leave() {
    if (!past.length && !listDirty) return UI.close('pickModal');
    UI.confirm('放弃修改', '识别设置的修改不会保存。', function () { UI.close('pickModal'); }, { danger: true, ok: '放弃' });
  }
  $('kBack').onclick = leave;
  document.addEventListener('keydown', function (e) {
    var top = Array.from(document.querySelectorAll('.modal-mask.show')).pop();
    if (e.key === 'Escape' && top && top.id === 'pickModal') { e.stopImmediatePropagation(); leave(); }
  }, true);
  $('kSave').onclick = function () {
    if (hasList && needNow.list) {
      var lr = testListCfg();
      if (!lr.ok) return UI.toast(lr.nextErr ? '下一页链接文字的正则写法有误，请修改后再保存' : '请先完成列表页配置，确保过滤后至少找到 1 篇文章', 'warning');
    }
    var miss = showArt ? urls.filter(function (u) { return !rules.some(function (r) { return hits(u, r); }); }).length : 0, t = users(), totalTasks = Math.max(1, t.length);
    if (showArt && rule) {
      var g = grab(url, rule);
      if ((needNow.title && !g.title) || (needNow.body && !g.body) || (needNow.time && !g.time)) {
        active = needNow.title && !g.title ? 'title' : needNow.body && !g.body ? 'body' : 'time'; draw(true);
        return UI.toast('请点选' + ({ title: '标题', body: '正文', time: '发布时间（自动发布任务必填）' })[active], 'warning');
      }
    }
    if (showArt) drop();
    UI.confirm('保存识别设置', '<b>' + host + '</b> 的文章将按此识别，影响本站点 <b>' + totalTasks + '</b> 个任务。' + (miss ? '<br>有 <b>' + miss + '</b> 篇未识别到，这类文章将采集失败。' : '') + (t.some(function (x) { return x.dest === 'publish'; }) ? '<br>自动发布的任务，下一次采集的文章需手动入库。' : ''), function () {
      apply({ layouts: showArt ? rules : [], list: readListCfg() }); UI.close('pickModal'); UI.toast('已保存');
    }, { ok: '确认保存' });
  };
  function apply(v) {
    db.rules[host] = v;
    users().forEach(function (t) { if (t.type === 'list') t.fresh = true; });
    C.save(); saved();
  }
  function allow(h) {
    host = h;
    if (C.perm || !users().some(function (t) { return t.dest === 'publish'; })) return true;
    UI.toast('该网站有自动发布任务，没有自动发布设置权限', 'warning');
  }
  window.Pick = {
    listFilled: listFilled,
    open: function (h, list, done, opts) {
      if (!allow(h)) return;
      opts = opts || {};
      saved = done; urls = list.slice();
      var stored = db.rules[h];
      var existingLayouts = stored ? (Array.isArray(stored) ? stored : (stored.layouts || [])) : null;
      var existingList = stored && !Array.isArray(stored) ? stored.list : null;
      needNow = opts.need || { list: !!opts.hasList, title: true, body: true };
      hasList = !!(needNow.list || existingList);
      showArt = !!(needNow.title || needNow.body || (existingLayouts && existingLayouts.length));
      $('kListPanel').hidden = !hasList;
      document.querySelector('#pickModal .k-main').hidden = !showArt;
      $('pickModal').classList.toggle('compact', !showArt);
      if (hasList) {
        $('kListUrl').value = (existingList && existingList.listUrl) || opts.listUrl || '';
        $('kListS').value = existingList ? (existingList.listStart || '') : '';
        $('kListE').value = existingList ? (existingList.listEnd || '') : '';
        $('kUrlInc').value = existingList ? (existingList.urlInclude || '') : '';
        $('kUrlExc').value = existingList ? (existingList.urlExclude || '') : '';
        $('kNextText').value = existingList && existingList.nextText != null ? existingList.nextText : '下一页';
        $('kListRe').value = existingList ? (existingList.listRe || '') : '';
        LIST_ITEMS.forEach(function (k) { setMode(k, modeOf(existingList, k)); });
      }
      $('kListSrcWrap').hidden = true; $('kListSrcSearch').value = ''; $('kViewListSrc').textContent = '查看列表页源代码';
      $('kListRes').hidden = true; listDirty = false;
      rules = JSON.parse(JSON.stringify((existingLayouts && existingLayouts.length) ? existingLayouts : [{ title: '', body: '', time: '', source: '' }]));
      past = []; rule = null;
      $('kTitle').textContent = '识别设置 · ' + h; $('kNew').value = ''; UI.open('pickModal');
      if (showArt) {
        url = list.filter(function (u) { return rules.some(function (r) { return hits(u, r); }); })[0] || list[0];
        rule = ruleOf(url) || (existingLayouts && existingLayouts.length ? null : rules[0]); focus();
      }
    }
  };
})();
