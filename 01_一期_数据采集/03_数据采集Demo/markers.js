(function () {
  'use strict';
  var C = Collect, db = C.db;
  var $ = function (id) { return document.getElementById(id); };
  var hostNow = '', doneFn = null, initialSnap = '', lastTest = null;

  function sampleHtml(url) {
    var alt = C.alt(url) || /changed|redesign/i.test(url);
    var title = alt ? '领事证件预约流程调整公告（新版页面）' : '关于2026年冬季签证中心窗口服务时间调整的通知';
    var time = alt ? '2026-11-29 14:20' : '2026-11-28 09:30';
    var src = url.indexOf('news.example.com') > -1 ? '示例新闻网' : '示例政策网';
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

  function extractByRule(url, rule) {
    var html = sampleHtml(url);
    var res = { html: html, ok: true };

    var t = sliceBetween(html, rule.titleStart, rule.titleEnd);
    res.title = t.ok ? { ok: true, val: stripTags(t.val) } : { ok: false, val: '', why: t.why };
    if (res.title.ok && !res.title.val) res.title = { ok: false, val: '', why: '去标签后标题为空' };

    var b = sliceBetween(html, rule.bodyStart, rule.bodyEnd);
    res.body = b.ok ? { ok: true, val: cleanBody(b.val) } : { ok: false, val: '', why: b.why };
    if (res.body.ok && !stripTags(res.body.val)) res.body = { ok: false, val: '', why: '清洗后正文为空' };

    if (rule.timeStart || rule.timeEnd) {
      var tm = sliceBetween(html, rule.timeStart, rule.timeEnd);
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
      res.time = { ok: true, val: '2026-11-28 09:30', auto: true };
    }

    if (rule.sourceStart || rule.sourceEnd) {
      var s = sliceBetween(html, rule.sourceStart, rule.sourceEnd);
      if (!s.ok) {
        res.source = { ok: false, val: '', why: s.why, custom: true };
      } else {
        var cleanedSrc = stripPrefix(stripTags(s.val), ['内容来源：', '内容来源:', '来源：', '来源:']);
        res.source = cleanedSrc
          ? { ok: true, val: cleanedSrc, custom: true }
          : { ok: false, val: '', why: '去前缀后来源为空', custom: true };
      }
    } else {
      res.source = { ok: true, val: url.indexOf('news.example.com') > -1 ? '示例新闻网' : '示例政策网', auto: true };
    }

    res.ok = res.title.ok && res.body.ok;
    res.ruleIssue = !res.time.ok || !res.source.ok;
    return res;
  }

  C.extractByRule = extractByRule;

  function readForm() {
    return {
      sampleUrl: $('mSample').value.trim(),
      titleStart: $('mTitleS').value,
      titleEnd: $('mTitleE').value,
      bodyStart: $('mBodyS').value,
      bodyEnd: $('mBodyE').value,
      timeStart: $('mTimeS').value,
      timeEnd: $('mTimeE').value,
      sourceStart: $('mSrcS').value,
      sourceEnd: $('mSrcE').value
    };
  }

  function snap() { return JSON.stringify(readForm()); }

  function validateSampleUrl(url) {
    if (!/^https?:\/\//i.test(url)) return '请填写以 http:// 或 https:// 开头的示例文章网址';
    try {
      var u = new URL(url);
      if (u.host.toLowerCase() !== hostNow.toLowerCase()) return '示例文章网址须与当前域名（' + hostNow + '）一致';
      if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.)/i.test(u.hostname)) return '不支持采集内网地址';
      return '';
    } catch (_) {
      return '示例文章网址格式不正确';
    }
  }

  function renderSource() {
    var url = $('mSample').value.trim();
    var err = validateSampleUrl(url);
    $('mSampleErr').textContent = err;
    $('mSampleErr').classList.toggle('show', !!err);
    if (err) return;
    var raw = sampleHtml(url);
    var q = $('mSrcSearch').value;
    var pre = $('mSrcPre');
    if (!q) {
      pre.textContent = raw;
      $('mSrcCount').textContent = '共 ' + raw.split('\n').length + ' 行（纯文本只读）';
      return;
    }
    var parts = raw.split(q);
    var count = parts.length - 1;
    $('mSrcCount').textContent = count ? '找到 ' + count + ' 处匹配' : '未找到匹配内容';
    pre.innerHTML = parts.map(UI.esc).join('<mark class="src-hl">' + UI.esc(q) + '</mark>');
  }

  function renderTest() {
    var form = readForm();
    var err = validateSampleUrl(form.sampleUrl);
    $('mSampleErr').textContent = err;
    $('mSampleErr').classList.toggle('show', !!err);
    if (err) {
      $('mTestBox').hidden = true;
      lastTest = null;
      return null;
    }
    var res = extractByRule(form.sampleUrl, form);
    lastTest = { snap: snap(), res: res };

    function row(label, field, isHtml) {
      var cls = field.ok ? 'ok' : 'err';
      var valHtml = field.ok
        ? (isHtml
            ? '<iframe class="m-preview-frame" sandbox="" srcdoc="' + UI.esc('<meta charset="utf-8"><style>body{font:13px/1.75 -apple-system,sans-serif;color:#262626;margin:0;padding:8px 10px}p{margin:0 0 8px}</style>' + field.val) + '"></iframe>'
            : '<div class="m-res-val">' + UI.esc(field.val) + (field.auto ? ' <span class="mini-tag">自动识别</span>' : '') + '</div>')
        : '<div class="m-res-err">未取到：' + UI.esc(field.why) + '</div>';
      return '<div class="m-res-row ' + cls + '"><div class="m-res-lbl">' + label + '</div><div class="m-res-cnt">' + valHtml + '</div></div>';
    }

    $('mTestResult').innerHTML =
      row('标题', res.title, false) +
      row('发布时间', res.time, false) +
      row('内容来源', res.source, false) +
      row('正文预览', res.body, true);
    $('mTestBox').hidden = false;
    return res;
  }

  function affectCount(h) {
    return db.tasks.filter(function (t) {
      return t.urls.some(function (u) { return C.host(u) === h; });
    }).length;
  }

  function open(host, samples, done) {
    hostNow = host;
    doneFn = done;
    var existing = db.rules[host];
    var defUrl = (existing && existing.sampleUrl) || (samples && samples[0]) || ('https://' + host + '/notice/20261128-01.html');
    $('mTitle').textContent = '识别设置 · ' + host;
    $('mSample').value = defUrl;
    $('mTitleS').value = existing ? existing.titleStart : '<h1 class="art-title">';
    $('mTitleE').value = existing ? existing.titleEnd : '</h1>';
    $('mBodyS').value = existing ? existing.bodyStart : '<div class="art-content">';
    $('mBodyE').value = existing ? existing.bodyEnd : '</div><!-- /art-content -->';
    $('mTimeS').value = existing ? (existing.timeStart || '') : '';
    $('mTimeE').value = existing ? (existing.timeEnd || '') : '';
    $('mSrcS').value = existing ? (existing.sourceStart || '') : '';
    $('mSrcE').value = existing ? (existing.sourceEnd || '') : '';
    $('mSampleErr').classList.remove('show');
    $('mSrcWrap').hidden = true;
    $('mSrcSearch').value = '';
    $('mTestBox').hidden = true;
    lastTest = null;
    initialSnap = snap();
    UI.open('markerModal');
  }

  function reset(host, done) {
    var n = affectCount(host);
    UI.confirm('恢复自动识别',
      '确定清除「' + UI.esc(host) + '」的识别设置并恢复自动识别吗？影响本站点 ' + n + ' 个任务，列表页任务下次采集将视同首次采集。',
      function () {
        delete db.rules[host];
        db.tasks.forEach(function (t) {
          if (t.type === 'list' && t.urls.some(function (u) { return C.host(u) === host; })) t.first = true;
        });
        C.save();
        UI.toast('已恢复自动识别');
        if (done) done();
      }, { ok: '确认恢复' });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var modal = $('markerModal');
    if (!modal) return;
    modal._dirty = function () { return snap() !== initialSnap; };

    $('mViewSrc').onclick = function () {
      var show = $('mSrcWrap').hidden;
      $('mSrcWrap').hidden = !show;
      $('mViewSrc').textContent = show ? '收起源代码' : '查看网页源代码';
      if (show) renderSource();
    };
    $('mSrcSearch').oninput = renderSource;
    $('mSample').oninput = function () {
      $('mSampleErr').classList.remove('show');
      if (!$('mSrcWrap').hidden) renderSource();
    };
    $('mTryBtn').onclick = function () {
      var res = renderTest();
      if (!res) return;
      if (res.ok && !res.ruleIssue) UI.toast('试一下成功，全部字段均已取到');
      else if (res.ok) UI.toast('标题和正文已取到，但部分选填项异常（已标红）', 'warning');
      else UI.toast('标题或正文未取到，请根据标红项调整标记', 'warning');
    };
    $('mSaveBtn').onclick = function () {
      var res = renderTest();
      if (!res) return;
      if (!res.ok) {
        UI.toast('须保证示例文章的标题和正文都取到才能保存', 'warning');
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

  window.Markers = { open: open, reset: reset, extractByRule: extractByRule };
})();
