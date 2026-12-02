(function () {
  'use strict';
  var C = Collect, db = C.db;
  var $ = function (id) { return document.getElementById(id); };
  var hostNow = '', needNow = { list: true, title: true, body: true }, showListNow = true, showArtNow = true, doneFn = null, initialSnap = '';

  function sampleListHtml(url) {
    var src = hostNow.indexOf('news.example.com') > -1 ? '示例新闻网' : '示例政策网';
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

  function sampleArticleHtml(url) {
    var alt = C.alt(url) || /changed|redesign/i.test(url);
    var title = alt ? '领事证件预约流程调整公告（新版页面）' : '关于2026年冬季签证中心窗口服务时间调整的通知';
    var time = alt ? '2026-11-29 14:20' : '2026-11-28 09:30';
    var src = (url || '').indexOf('news.example.com') > -1 ? '示例新闻网' : '示例政策网';
    if (alt) {
      return '<!DOCTYPE html>\n<html lang="zh-CN">\n<head><meta charset="utf-8"><title>' + title + '</title></head>\n<body>\n' +
        '  <header class="site-hd"><h1>' + src + '</h1></header>\n' +
        '  <main class="new-layout">\n' +
        '    <h2 class="headline">' + title + '</h2>\n' +
        '    <div class="meta-bar"><em>发布时间：' + time + '</em> | <em>来源：' + src + '</em></div>\n' +
        '    <section class="story-main">\n' +
        '      <p>为进一步提升窗口服务效率，自 2026 年 12 月 1 日起，领事证件业务全面实行分时段预约受理。</p>\n' +
        '      <p>请申请人提前在官网核对材料清单，按预约时段携带有效证件到场办理。</p>\n' +
        '    </section><!-- /story-main -->\n' +
        '  </main>\n</body>\n</html>';
    }
    return '<!DOCTYPE html>\n<html lang="zh-CN">\n<head><meta charset="utf-8"><title>' + title + '</title></head>\n<body>\n' +
      '  <header class="site-nav"><a href="/">首页</a> &gt; 通知公告</header>\n' +
      '  <article class="detail-wrap">\n' +
      '    <h1 class="art-title">' + title + '</h1>\n' +
      '    <div class="art-meta">\n' +
      '      <span class="art-time">发布时间：' + time + '</span>\n' +
      '      <span class="art-source">来源：' + src + '</span>\n' +
      '    </div>\n' +
      '    <div class="art-content">\n' +
      '      <p>各位申请人：冬季办理高峰期间，签证中心工作日受理时间调整为 09:00–16:30，周末及法定节假日不对外办公。</p>\n' +
      '      <p>已预约成功的申请人请按确认单时间提前 15 分钟到场，如遇特殊情况需改期，请至少提前 24 小时在线办理。</p>\n' +
      '    </div><!-- /art-content -->\n' +
      '  </article>\n' +
      '  <script>window.__xssTest = true;</script>\n</body>\n</html>';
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

  var PAIR_KEYS = ['list', 'title', 'body', 'time', 'source'];

  function modeOf(rule, key) { return (rule && rule.modes && rule.modes[key]) || 'text'; }

  function filled(rule, key) {
    if (!rule) return false;
    if (modeOf(rule, key) === 'regex') return !!(rule[key + 'Re'] || '').trim();
    return !!(rule[key + 'Start'] && rule[key + 'End']);
  }

  function touched(rule, key) {
    if (!rule) return false;
    if (modeOf(rule, key) === 'regex') return !!(rule[key + 'Re'] || '').trim();
    return !!(rule[key + 'Start'] || rule[key + 'End']);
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

  function pick(html, rule, key) {
    return modeOf(rule, key) === 'regex'
      ? regexSlice(html, rule[key + 'Re'])
      : sliceBetween(html, rule[key + 'Start'], rule[key + 'End']);
  }

  function stripTags(html) {
    return new DOMParser().parseFromString(html, 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
  }

  function stripPrefix(text, prefixes) {
    var out = text.trim();
    prefixes.forEach(function (p) {
      if (out.indexOf(p) === 0) out = out.slice(p.length).trim();
    });
    return out;
  }

  function cleanBody(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script, style, iframe, form, object, embed').forEach(function (n) { n.remove(); });
    return doc.body.innerHTML.trim();
  }

  var NON_PAGE_EXT = /\.(?:jpg|jpeg|png|gif|webp|svg|bmp|ico|pdf|doc|docx|xls|xlsx|ppt|pptx|zip|rar|7z|tar|gz|mp3|mp4|avi|mov)(?:[?#]|$)/i;

  function extractListByRule(listUrl, rule) {
    var html = sampleListHtml(listUrl);
    var area = pick(html, rule, 'list');
    var links = [];
    var filtered = [];
    var seen = new Set();
    var inc = rule.urlInclude || '';
    var exc = rule.urlExclude || '';
    var incRe = modeOf(rule, 'inc') === 'regex' && inc.trim() ? compileRe(inc) : null;
    var excRe = modeOf(rule, 'exc') === 'regex' && exc.trim() ? compileRe(exc) : null;
    if (incRe && incRe.err) area = { ok: false, why: '链接须包含：' + incRe.err };
    else if (excRe && excRe.err) area = { ok: false, why: '链接不包含：' + excRe.err };
    if (area.ok) {
      var doc = new DOMParser().parseFromString(area.val, 'text/html');
      doc.querySelectorAll('a[href]').forEach(function (a) {
        var rawHref = (a.getAttribute('href') || '').trim();
        if (!rawHref || /^(javascript:|mailto:|tel:|#)/i.test(rawHref)) return;
        var abs = '';
        try { abs = new URL(rawHref, listUrl).href; } catch (_) { return; }
        if (!/^https?:\/\//i.test(abs) || NON_PAGE_EXT.test(abs)) return;
        if (seen.has(abs)) return;
        seen.add(abs);
        var titleAttr = (a.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
        var text = titleAttr || a.textContent.replace(/\s+/g, ' ').trim() || abs;
        var truncated = /(?:\u2026|\.\.\.)$/.test(text);
        var reasons = [];
        if (incRe) { if (!incRe.re.test(abs)) reasons.push('不匹配须包含的正则「' + inc + '」'); }
        else if (inc && abs.indexOf(inc) < 0) reasons.push('不含须包含的文字「' + inc + '」');
        if (excRe) { if (excRe.re.test(abs)) reasons.push('匹配不包含的正则「' + exc + '」'); }
        else if (exc && abs.indexOf(exc) >= 0) reasons.push('含不包含的文字「' + exc + '」');
        if (reasons.length) {
          filtered.push({ text: text, url: abs, why: reasons.join('、') });
          return;
        }
        links.push({ text: text, url: abs, truncated: truncated });
      });
    }
    var listRes = !area.ok
      ? { ok: false, links: [], filtered: [], why: area.why }
      : (links.length
          ? { ok: true, links: links, filtered: filtered, why: '' }
          : { ok: false, links: [], filtered: filtered, why: filtered.length ? '列表区域链接经条件过滤后剩余 0 篇' : '列表区域内未找到任何有效文章链接' });

    var nextText = (rule.nextText || '').trim();
    var nextUrl = '', nextErr = '';
    var nextRe = modeOf(rule, 'next') === 'regex' && nextText ? compileRe(nextText) : null;
    if (nextRe && nextRe.err) nextErr = nextRe.err;
    if (nextText && !nextErr) {
      var fullDoc = new DOMParser().parseFromString(html, 'text/html');
      var anchors = Array.from(fullDoc.querySelectorAll('a[href]'));
      var found = anchors.find(function (a) {
        var txt = a.textContent.trim();
        return nextRe ? nextRe.re.test(txt) : txt === nextText;
      });
      if (found) {
        try {
          var resolved = new URL((found.getAttribute('href') || '').trim(), listUrl).href;
          if (/^https?:\/\//i.test(resolved)) nextUrl = resolved;
        } catch (_) {}
      }
    }
    return { html: html, ok: listRes.ok, list: listRes, nextText: nextText, nextUrl: nextUrl, nextErr: nextErr, nextIsRe: !!nextRe };
  }

  function extractByRule(url, rule, need) {
    need = need || { title: true, body: true };
    var html = sampleArticleHtml(url);
    var res = { html: html, ok: true };

    var t = pick(html, rule, 'title');
    res.title = t.ok ? { ok: true, val: stripTags(t.val) } : { ok: false, val: '', why: t.why };
    if (res.title.ok && !res.title.val) res.title = { ok: false, val: '', why: '去标签后标题为空' };

    if (need.body || touched(rule, 'body')) {
      var b = pick(html, rule, 'body');
      res.body = b.ok ? { ok: true, val: cleanBody(b.val) } : { ok: false, val: '', why: b.why };
      if (res.body.ok && !stripTags(res.body.val)) res.body = { ok: false, val: '', why: '清洗后正文为空' };
    } else {
      res.body = { ok: true, val: '', skipped: true };
    }

    if (touched(rule, 'time')) {
      var tm = pick(html, rule, 'time');
      if (!tm.ok) {
        res.time = { ok: false, val: '', why: tm.why, custom: true };
      } else {
        var cleanedTime = stripPrefix(stripTags(tm.val), ['发布时间：', '发布时间:', '时间：', '时间:', '日期：', '日期:']);
        var validTime = /^\d{4}-\d{2}-\d{2}(?:\s+\d{2}:\d{2}(?::\d{2})?)?$/.test(cleanedTime);
        res.time = validTime
          ? { ok: true, val: cleanedTime, custom: true }
          : { ok: false, val: cleanedTime, why: '提取到的发布时间格式无效', custom: true };
      }
    } else {
      res.time = { ok: true, val: '', skipped: true };
    }

    if (touched(rule, 'source')) {
      var s = pick(html, rule, 'source');
      if (!s.ok) {
        res.source = { ok: false, val: '', why: s.why, custom: true };
      } else {
        var cleanedSrc = stripPrefix(stripTags(s.val), ['内容来源：', '内容来源:', '来源：', '来源:']);
        res.source = cleanedSrc
          ? { ok: true, val: cleanedSrc, custom: true }
          : { ok: false, val: '', why: '去前缀后来源为空', custom: true };
      }
    } else {
      res.source = { ok: true, val: '', skipped: true };
    }

    res.ok = (!need.title || res.title.ok) && (!need.body || res.body.ok);
    res.ruleIssue = !res.time.ok || !res.source.ok;
    return res;
  }

  C.extractByRule = extractByRule;
  C.extractListByRule = extractListByRule;

  var RE_IDS = { list: 'mListRe', title: 'mTitleRe', body: 'mBodyRe', time: 'mTimeRe', source: 'mSourceRe' };
  var LIST_ITEMS = ['list', 'inc', 'exc', 'next'];

  function itemEl(key) { return document.querySelector('#markerModal .m-item[data-item="' + key + '"]'); }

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

  function readForm() {
    var prev = db.rules[hostNow] || {};
    var prevModes = prev.modes || {};
    var modes = {};
    ['list', 'inc', 'exc', 'next', 'title', 'body', 'time', 'source'].forEach(function (k) {
      var shown = LIST_ITEMS.indexOf(k) > -1 ? showListNow : showArtNow;
      modes[k] = shown ? uiMode(k) : (prevModes[k] || 'text');
    });
    var res = {
      modes: modes,
      hasList: showListNow,
      listUrl: showListNow ? $('mListUrl').value.trim() : (prev.listUrl || ''),
      listStart: showListNow ? $('mListS').value : (prev.listStart || ''),
      listEnd: showListNow ? $('mListE').value : (prev.listEnd || ''),
      urlInclude: showListNow ? $('mUrlInc').value : (prev.urlInclude || ''),
      urlExclude: showListNow ? $('mUrlExc').value : (prev.urlExclude || ''),
      nextText: showListNow ? $('mNextText').value.trim() : (prev.nextText || ''),
      sampleUrl: showArtNow ? $('mSample').value.trim() : (prev.sampleUrl || ''),
      titleStart: showArtNow ? $('mTitleS').value : (prev.titleStart || ''),
      titleEnd: showArtNow ? $('mTitleE').value : (prev.titleEnd || ''),
      bodyStart: showArtNow ? $('mBodyS').value : (prev.bodyStart || ''),
      bodyEnd: showArtNow ? $('mBodyE').value : (prev.bodyEnd || ''),
      timeStart: showArtNow ? $('mTimeS').value : (prev.timeStart || ''),
      timeEnd: showArtNow ? $('mTimeE').value : (prev.timeEnd || ''),
      sourceStart: showArtNow ? $('mSrcS').value : (prev.sourceStart || ''),
      sourceEnd: showArtNow ? $('mSrcE').value : (prev.sourceEnd || '')
    };
    PAIR_KEYS.forEach(function (k) {
      var shown = k === 'list' ? showListNow : showArtNow;
      res[k + 'Re'] = shown ? $(RE_IDS[k]).value : (prev[k + 'Re'] || '');
    });
    return res;
  }

  function snap() { return JSON.stringify(readForm()); }

  function validateUrl(url, label) {
    if (!/^https?:\/\//i.test(url)) return '请填写以 http:// 或 https:// 开头的' + label;
    try {
      var u = new URL(url);
      if (u.host.toLowerCase() !== hostNow.toLowerCase()) return label + '须与当前域名（' + hostNow + '）一致';
      if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.)/i.test(u.hostname)) return '不支持采集内网地址';
      return '';
    } catch (_) {
      return label + '格式不正确';
    }
  }

  function renderSource(kind) {
    var isList = kind === 'list';
    var url = $(isList ? 'mListUrl' : 'mSample').value.trim();
    var errEl = $(isList ? 'mListUrlErr' : 'mSampleErr');
    var err = validateUrl(url, isList ? '示例列表页网址' : '示例文章网址');
    errEl.textContent = err;
    errEl.classList.toggle('show', !!err);
    if (err) return;
    var raw = isList ? sampleListHtml(url) : sampleArticleHtml(url);
    var q = $(isList ? 'mListSrcSearch' : 'mSrcSearch').value;
    var pre = $(isList ? 'mListSrcPre' : 'mSrcPre');
    var cnt = $(isList ? 'mListSrcCount' : 'mSrcCount');
    if (!q) {
      pre.textContent = raw;
      cnt.textContent = '共 ' + raw.split('\n').length + ' 行（纯文本只读）';
      return;
    }
    var parts = raw.split(q);
    var count = parts.length - 1;
    cnt.textContent = count ? '找到 ' + count + ' 处匹配' : '未找到匹配内容';
    pre.innerHTML = parts.map(UI.esc).join('<mark class="src-hl">' + UI.esc(q) + '</mark>');
  }

  function renderTest() {
    var form = readForm();
    var listRes = null;
    var artRes = null;
    var listValid = true;
    var artValid = true;

    if (showListNow) {
      var lErr = validateUrl(form.listUrl, '示例列表页网址');
      $('mListUrlErr').textContent = lErr;
      $('mListUrlErr').classList.toggle('show', !!lErr);
      if (lErr) {
        listValid = false;
      } else {
        listRes = extractListByRule(form.listUrl, form);
        if (showArtNow && listRes.ok && !form.sampleUrl && listRes.list.links[0]) {
          $('mSample').value = listRes.list.links[0].url;
          form.sampleUrl = listRes.list.links[0].url;
        }
      }
    }

    if (showArtNow) {
      var aErr = validateUrl(form.sampleUrl, '示例文章网址');
      $('mSampleErr').textContent = aErr;
      $('mSampleErr').classList.toggle('show', !!aErr);
      if (aErr) artValid = false;
      else artRes = extractByRule(form.sampleUrl, form, needNow);
    }

    if (!listRes && !artRes) {
      $('mTestBox').hidden = true;
      return null;
    }

    function row(label, ok, contentHtml) {
      return '<div class="m-res-row ' + (ok ? 'ok' : 'err') + '"><div class="m-res-lbl">' + label + '</div><div class="m-res-cnt">' + contentHtml + '</div></div>';
    }

    var html = '';
    if (showListNow && listRes) {
      var flt = listRes.list.filtered || [];
      var hasTrunc = listRes.list.links.some(function (l) { return l.truncated; });
      var fltHtml = flt.length
        ? '<details class="m-filtered-box"><summary>已过滤 ' + flt.length + ' 条（点击展开查看原因）</summary><ul class="m-filtered-list">' +
            flt.map(function (f) {
              return '<li><span>' + UI.esc(f.text) + '</span> <span class="cell-muted">' + UI.esc(f.url) + '</span><span class="m-filter-why">' + UI.esc(f.why) + '</span></li>';
            }).join('') + '</ul></details>'
        : '';
      var truncHint = hasTrunc ? '<div class="warn-hint">列表标题可能不完整，可改用采集正文</div>' : '';
      var linksHtml = listRes.ok
        ? '<div class="m-res-val">共找到 <b>' + listRes.list.links.length + '</b> 篇，已过滤 <b>' + flt.length + '</b> 条' + (listRes.list.links.length > 10 ? '（展示前 10 篇）' : '') + '</div>' +
          '<ol class="m-link-list">' + listRes.list.links.slice(0, 10).map(function (l) {
            return '<li><span>' + UI.esc(l.text) + '</span>' + (l.truncated ? ' <span class="mini-tag orange">可能被截断</span>' : '') + ' <span class="cell-muted">' + UI.esc(l.url) + '</span></li>';
          }).join('') + '</ol>' + truncHint + fltHtml
        : '<div class="m-res-err">未取到：' + UI.esc(listRes.list.why) + '</div>' + fltHtml;
      html += row('列表文章', listRes.ok, linksHtml);
      var nextHtml = !listRes.nextText
        ? '<div class="m-res-val cell-muted">未设置下一页文字（仅采第 1 页）</div>'
        : listRes.nextErr
          ? '<div class="m-res-err">' + UI.esc(listRes.nextErr) + '</div>'
          : (listRes.nextUrl
              ? '<div class="m-res-val">' + UI.esc(listRes.nextUrl) + '</div>'
              : '<div class="m-res-val cell-muted">未找到' + (listRes.nextIsRe ? '文字匹配正则' : '文字为') + '「' + UI.esc(listRes.nextText) + '」的下一页链接（采集多页时将提前结束）</div>');
      html += row('下一页', !listRes.nextErr, nextHtml);
    }

    if (showArtNow && artRes) {
      html += row('标题', artRes.title.ok, artRes.title.ok
        ? '<div class="m-res-val">' + UI.esc(artRes.title.val) + '</div>'
        : '<div class="m-res-err">未取到：' + UI.esc(artRes.title.why) + '</div>');
      if (needNow.body || touched(form, 'time')) {
        html += row('发布时间', artRes.time.ok, artRes.time.ok
          ? '<div class="m-res-val">' + (artRes.time.skipped ? '<span class="cell-muted">未设置，不采集</span>' : UI.esc(artRes.time.val)) + '</div>'
          : '<div class="m-res-err">未取到：' + UI.esc(artRes.time.why) + '</div>');
      }
      if (needNow.body || touched(form, 'source')) {
        html += row('内容来源', artRes.source.ok, artRes.source.ok
          ? '<div class="m-res-val">' + (artRes.source.skipped ? '<span class="cell-muted">未设置，不采集</span>' : UI.esc(artRes.source.val)) + '</div>'
          : '<div class="m-res-err">未取到：' + UI.esc(artRes.source.why) + '</div>');
      }
      if (needNow.body || touched(form, 'body')) {
        html += row('正文预览', artRes.body.ok, artRes.body.ok
          ? '<iframe class="m-preview-frame" sandbox="" srcdoc="' + UI.esc('<meta charset="utf-8"><style>body{font:13px/1.75 -apple-system,sans-serif;color:#262626;margin:0;padding:8px 10px}p{margin:0 0 8px}</style>' + artRes.body.val) + '"></iframe>'
          : '<div class="m-res-err">未取到：' + UI.esc(artRes.body.why) + '</div>');
      }
    }

    $('mTestResult').innerHTML = html;
    $('mTestBox').hidden = false;

    var allOk = !(listRes && listRes.nextErr) &&
                (!needNow.list || (listValid && listRes && listRes.ok)) &&
                (!needNow.title || (artValid && artRes && artRes.title.ok)) &&
                (!needNow.body || (artValid && artRes && artRes.body.ok)) &&
                (!needNow.time || (artValid && artRes && artRes.time.ok && !artRes.time.skipped));
    var hasOptionalIssue = artRes && artRes.ruleIssue;
    return { ok: allOk, ruleIssue: hasOptionalIssue, listRes: listRes, artRes: artRes };
  }

  function affectCount(h) {
    var existing = db.tasks.filter(function (t) {
      return t.urls.some(function (u) { return C.host(u) === h; });
    }).length;
    return Math.max(1, existing);
  }

  function open(host, opts, done) {
    hostNow = host;
    doneFn = done;
    opts = opts || {};
    var existing = db.rules[host];
    needNow = opts.need || { list: !!opts.hasList, title: true, body: true };
    showListNow = !!(needNow.list || touched(existing, 'list'));
    showArtNow = !!(needNow.title || needNow.body || touched(existing, 'title') || touched(existing, 'body'));

    $('mTitle').textContent = '识别设置 · ' + host;
    $('mListSection').hidden = !showListNow;
    $('mArtSection').hidden = !showArtNow;

    if (showListNow) {
      $('mListUrl').value = (existing && existing.listUrl) || opts.listUrl || '';
      $('mListS').value = existing ? (existing.listStart || '') : '';
      $('mListE').value = existing ? (existing.listEnd || '') : '';
      $('mUrlInc').value = existing ? (existing.urlInclude || '') : '';
      $('mUrlExc').value = existing ? (existing.urlExclude || '') : '';
      $('mNextText').value = existing ? (existing.nextText != null ? existing.nextText : '下一页') : '下一页';
      $('mListRe').value = existing ? (existing.listRe || '') : '';
      LIST_ITEMS.forEach(function (k) { setMode(k, modeOf(existing, k)); });
    }

    if (showArtNow) {
      var defArtUrl = (existing && existing.sampleUrl) || opts.articleUrl || '';
      if (showListNow && !defArtUrl && existing && existing.listUrl && filled(existing, 'list')) {
        var preList = extractListByRule(existing.listUrl, existing);
        if (preList.ok && preList.list.links[0]) defArtUrl = preList.list.links[0].url;
      }
      $('mSample').value = defArtUrl;
      $('mTitleS').value = existing ? (existing.titleStart || '') : '';
      $('mTitleE').value = existing ? (existing.titleEnd || '') : '';
      $('mBodyS').value = existing ? (existing.bodyStart || '') : '';
      $('mBodyE').value = existing ? (existing.bodyEnd || '') : '';
      $('mTimeS').value = existing ? (existing.timeStart || '') : '';
      $('mTimeE').value = existing ? (existing.timeEnd || '') : '';
      $('mSrcS').value = existing ? (existing.sourceStart || '') : '';
      $('mSrcE').value = existing ? (existing.sourceEnd || '') : '';
      ['title', 'body', 'time', 'source'].forEach(function (k) {
        $(RE_IDS[k]).value = existing ? (existing[k + 'Re'] || '') : '';
        setMode(k, modeOf(existing, k));
      });
      $('mTitleStar').hidden = !needNow.title;
      $('mBodyStar').hidden = !needNow.body;
      $('mTimeStar').hidden = !needNow.time;
      var onlyTitle = needNow.title && !needNow.body && !(touched(existing, 'body') || touched(existing, 'time') || touched(existing, 'source'));
      $('mBodyRow').hidden = onlyTitle;
      $('mTimeRow').hidden = onlyTitle;
      $('mSrcRow').hidden = onlyTitle;
    }

    ['mListUrlErr', 'mSampleErr'].forEach(function (id) { $(id).classList.remove('show'); });
    $('mListSrcWrap').hidden = true;
    $('mListSrcSearch').value = '';
    $('mViewListSrc').textContent = '查看网页源代码';
    $('mSrcWrap').hidden = true;
    $('mSrcSearch').value = '';
    $('mViewSrc').textContent = '查看网页源代码';
    $('mTestBox').hidden = true;
    initialSnap = snap();
    UI.open('markerModal');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var modal = $('markerModal');
    if (!modal) return;
    modal._dirty = function () { return snap() !== initialSnap; };

    modal.addEventListener('click', function (e) {
      var btn = e.target.closest('.m-mode button');
      if (!btn) return;
      setMode(btn.closest('.m-item').getAttribute('data-item'), btn.getAttribute('data-m'));
    });

    $('mViewListSrc').onclick = function () {
      var show = $('mListSrcWrap').hidden;
      $('mListSrcWrap').hidden = !show;
      $('mViewListSrc').textContent = show ? '收起源代码' : '查看网页源代码';
      if (show) renderSource('list');
    };
    $('mListSrcSearch').oninput = function () { renderSource('list'); };
    $('mListUrl').oninput = function () {
      $('mListUrlErr').classList.remove('show');
      if (!$('mListSrcWrap').hidden) renderSource('list');
    };

    $('mViewSrc').onclick = function () {
      var show = $('mSrcWrap').hidden;
      $('mSrcWrap').hidden = !show;
      $('mViewSrc').textContent = show ? '收起源代码' : '查看网页源代码';
      if (show) renderSource('article');
    };
    $('mSrcSearch').oninput = function () { renderSource('article'); };
    $('mSample').oninput = function () {
      $('mSampleErr').classList.remove('show');
      if (!$('mSrcWrap').hidden) renderSource('article');
    };

    $('mTryBtn').onclick = function () {
      var res = renderTest();
      if (!res) return;
      if (res.ok && !res.ruleIssue) UI.toast('试一下成功，必填项均已取到');
      else if (res.ok) UI.toast('必填项已取到，但部分选填项异常（已标红）', 'warning');
      else UI.toast('有必填项未取到，请根据标红项调整标记或正则', 'warning');
    };

    $('mSaveBtn').onclick = function () {
      var res = renderTest();
      if (!res || !res.ok) {
        var reqs = [];
        if (res && res.listRes && res.listRes.nextErr) return UI.toast('下一页链接文字的正则写法有误，请修改后再保存', 'warning');
        if (needNow.list) reqs.push('列表区域至少找到 1 篇文章');
        if (needNow.title && needNow.body) reqs.push('文章页标题、正文都取到');
        else if (needNow.title) reqs.push('文章页标题取到');
        if (needNow.time) reqs.push('发布时间取到（自动发布任务必填）');
        UI.toast('须保证' + reqs.join('，且') + '才能保存', 'warning');
        return;
      }
      var form = readForm();
      var n = affectCount(hostNow);
      UI.confirm('保存识别设置',
        '保存后将应用于本站点「' + UI.esc(hostNow) + '」域名下的 ' + n + ' 个任务（从下一篇抓取起生效，列表页任务下次采集视同首次采集）。确定保存吗？',
        function () {
          db.rules[hostNow] = form;
          db.tasks.forEach(function (t) {
            if (t.type === 'list' && t.urls.some(function (u) { return C.host(u) === hostNow; })) t.first = true;
          });
          C.save();
          initialSnap = snap();
          UI.close('markerModal');
          UI.toast('识别设置已保存');
          if (doneFn) doneFn();
        }, { ok: '确认保存' });
    };
  });

  window.Markers = { open: open, filled: filled, extractByRule: extractByRule, extractListByRule: extractListByRule };
})();
