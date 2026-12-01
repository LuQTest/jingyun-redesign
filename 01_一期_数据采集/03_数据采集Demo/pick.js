// 识别设置：左文章、中网页、右内容，点选后全部文章即时重新识别。rule = { title, body, time, source, skip }，值为元素的 class，skip 为正文里去掉的部分；同域名多条即多个版式
(function () {
  var C = Collect, db = C.db, $ = function (id) { return document.getElementById(id); };
  var FIELDS = [['title', '标题'], ['body', '正文'], ['time', '发布时间'], ['source', '内容来源']];
  var host, urls, rules, rule, url, active, past, saved;
  function auto(u) { return C.alt(u) ? { title: 'b-title', body: '', time: 'b-date', source: '' } : { title: 'a-title', body: 'a-side', time: 'a-update', source: 'a-source' }; }
  var JUNK = '<div class="x-share">分享到：微信　微博　复制链接</div>', READ = '<div class="x-read"><b>推荐阅读</b><br>签证预约改期操作说明<br>护照有效期要求说明</div>', AD = '<div class="x-ad">广告推广：一站式加急代办咨询 · 点击了解详情</div>';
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
  // 当前文章归正在编辑的版式，其余归第一个匹配的版式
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
    // 比可视区高的定位到开头
    if (move && on) {
      if (on.offsetHeight < $('kPage').clientHeight) on.scrollIntoView({ block: 'nearest' });
      else $('kPage').scrollTop += on.getBoundingClientRect().top - $('kPage').getBoundingClientRect().top - 60;
    }
    var got = rule ? grab(url, rule) : {};
    $('kFields').innerHTML = !rule ? (rules.length < 5 ? '<button class="btn primary" data-new>为这篇设置新版式</button>' : '<div class="cell-muted">最多 5 个版式</div>') : FIELDS.map(function (f, k) {
      var v = got[f[0]], set = rule[f[0]];
      return '<div class="k-field' + (f[0] === active ? ' on' : '') + '" data-f="' + f[0] + '"><div class="k-name"><span>' + (k < 2 ? '<span class="form-required">*</span>' : '') + f[1] + '</span>' + (k > 1 && set ? '<span class="text-link" data-clear="' + f[0] + '">清除</span>' : '') + '</div>' +
        '<div class="k-val' + (v ? '' : ' none') + '">' + (v ? UI.esc(v) : set ? '未识别到' : k < 2 ? '请在网页中点选' : '自动识别') + '</div></div>';
    }).join('') + (rules.length < 5 && rules.some(function (r) { return r !== rule || urls.length > 1; }) && rule.title && rule.body ? '<span class="text-link" data-split>为这篇设置新版式</span>' : '');
  }
  function drop() { var l = rules.filter(function (r) { return r.title && r.body; }); if (l.length) rules = l; }
  function pick(u) { drop(); rule = null; url = u; rule = ruleOf(u) || null; focus(); }
  function focus() { active = rule && !rule.title ? 'title' : rule && !grab(url, rule).body ? 'body' : 'title'; $('kPage').scrollTop = 0; draw(true); }
  // 未识别的排最后；从已有版式拆出的排在原版式前面，优先匹配
  function create(r) { mark(); rules.splice(rule ? rules.indexOf(rule) : rules.length, 0, r); rule = r; focus(); }
  // 撤销：每次修改前存一份
  function mark() { past.push(JSON.stringify({ rules: rules, n: rules.indexOf(rule), url: url, active: active })); }
  $('kUndo').onclick = function () {
    if (!past.length) return;
    var o = JSON.parse(past.pop()), moved = o.url !== url;
    rules = o.rules; rule = rules[o.n] || null; url = o.url; active = o.active; if (moved) $('kPage').scrollTop = 0; draw(moved);
  };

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
  // 正文吸附到整块：含两个以上段落、图片等内容的最近一层；其余取点中的元素
  function target(el) {
    var own = el.closest('#kPage [class]'); if (!own) return null;
    if (active !== 'body') return own;
    for (var x = el; x && x.id !== 'kPage'; x = x.parentNode) if (x.querySelectorAll(':scope > p, :scope > h4, :scope > figure').length > 1) return x;
    return own;
  }
  // 正文里可去掉的部分：有自己的标识，且不是普通段落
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
    if (e.target.hasAttribute('data-new')) return create(Object.assign({}, auto(url)));
    if (e.target.hasAttribute('data-split')) return create({ title: '', body: '', time: '', source: '' });
    if (c) { mark(); rule[c] = ''; active = c; return draw(); }
    if (f) { active = f.getAttribute('data-f'); draw(true); }
  };
  function leave() {
    if (!past.length) return UI.close('pickModal');
    UI.confirm('放弃修改', '识别设置的修改不会保存。', function () { UI.close('pickModal'); }, { danger: true, ok: '放弃' });
  }
  $('kBack').onclick = leave;
  document.addEventListener('keydown', function (e) {
    var top = Array.from(document.querySelectorAll('.modal-mask.show')).pop();
    if (e.key === 'Escape' && top && top.id === 'pickModal') { e.stopImmediatePropagation(); leave(); }
  }, true);
  $('kSave').onclick = function () {
    var miss = urls.filter(function (u) { return !rules.some(function (r) { return hits(u, r); }); }).length, t = users();
    if (rule && !hits(url, rule)) { active = grab(url, rule).title ? 'body' : 'title'; draw(true); return UI.toast('请点选' + (active === 'body' ? '正文' : '标题'), 'warning'); }
    drop();
    UI.confirm('保存识别设置', '<b>' + host + '</b> 的文章将按此识别' + (t.length ? '，影响本站点 <b>' + t.length + '</b> 个任务' : '') + '。' + (miss ? '<br>有 <b>' + miss + '</b> 篇未识别到，这类文章将采集失败。' : '') + (t.some(function (x) { return x.dest === 'publish'; }) ? '<br>自动发布的任务，下一次采集的文章需手动入库。' : ''), function () {
      apply(rules); UI.close('pickModal'); UI.toast('已保存');
    }, { ok: '确认保存' });
  };
  function apply(v) {
    if (v) db.rules[host] = v; else delete db.rules[host];
    users().forEach(function (t) { if (t.type === 'list') t.fresh = true; });
    C.save(); saved();
  }
  function allow(h) {
    host = h;
    if (C.perm || !users().some(function (t) { return t.dest === 'publish'; })) return true;
    UI.toast('该网站有自动发布任务，没有自动发布设置权限', 'warning');
  }
  window.Pick = {
    open: function (h, list, done) {
      if (!allow(h)) return;
      saved = done; urls = list.slice(); rules = JSON.parse(JSON.stringify(db.rules[h] || [auto(list[0])])); past = []; rule = null;
      $('kTitle').textContent = '识别设置 · ' + h; $('kNew').value = ''; UI.open('pickModal');
      url = list.filter(function (u) { return rules.some(function (r) { return hits(u, r); }); })[0] || list[0];
      rule = ruleOf(url) || (db.rules[h] ? null : rules[0]); focus();
    },
    reset: function (h, done) {
      if (!allow(h)) return;
      saved = done; var t = users();
      UI.confirm('恢复自动识别', '将删除 <b>' + h + '</b> 的识别设置' + (t.length ? '，影响本站点 <b>' + t.length + '</b> 个任务' : '') + '。' + (t.some(function (x) { return x.dest === 'publish'; }) ? '<br>自动发布的任务，下一次采集的文章需手动入库。' : ''), function () { apply(null); UI.toast('已恢复自动识别'); }, { danger: true, ok: '确认恢复' });
    }
  };
})();
