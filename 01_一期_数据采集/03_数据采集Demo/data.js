// Demo 数据与模拟采集，存 sessionStorage；清空会话即恢复初始数据
(function () {
  var KEY = 'collect-phase1-v6';
  var Q = new URLSearchParams(location.search), AUDIT = Q.get('audit') !== '0';
  var INGEST = Q.get('ingest') !== '0', ADD = Q.get('add') !== '0', PERM = Q.get('perm') !== '0';
  var COLUMNS = [
    { name: '签证服务', level: 1, model: '文章系统', auth: true },
    { name: '签证须知', level: 2, model: '文章系统', auth: true },
    { name: '常见问题', level: 2, model: '文章系统', auth: true },
    { name: '内部资料', level: 2, model: '文章系统', auth: false },
    { name: '新闻动态', level: 1, model: '文章系统', auth: true },
    { name: '通知公告', level: 2, model: '文章系统', auth: true },
    { name: '历史资讯', level: 2, model: '文章系统', auth: false },
    { name: '资料下载', level: 1, model: '下载系统', auth: true },
    { name: '首页弹窗', level: 1, model: '弹窗公告', auth: true }
  ];
  var N = 'https://news.example.com/', P = 'https://policy.example.org/';
  function it(id, title, url, st, o) {
    return Object.assign({ id: id, title: title, raw: title, url: url, st: st, source: url.indexOf(N) === 0 ? '示例新闻网' : '示例政策网', pub: '2026-11-26 10:20', col: '通知公告' }, o || {});
  }
  function seed() {
    return { next: 9, seq: 9000, blocked: [], rules: {
      'policy.example.org': {
        hasList: true,
        listUrl: P + 'notice/',
        listStart: '<ul class="art-list">', listEnd: '</ul>',
        urlInclude: '/notice/', urlExclude: 'more',
        nextText: '下一页',
        sampleUrl: P + 'notice/20261128-01.html',
        titleStart: '<h1 class="art-title">', titleEnd: '</h1>',
        bodyStart: '<div class="art-content">', bodyEnd: '</div><!-- /art-content -->',
        timeStart: '<span class="art-time">', timeEnd: '</span>',
        sourceStart: '<span class="art-source">', sourceEnd: '</span>'
      }
    }, tasks: [
      { id: 4, type: 'list', urls: [P + 'notice/'], pages: 2, col: '通知公告', st: 'partial', by: '王敏', at: '2026-11-30 15:20', runs: [{ at: '2026-11-30 15:20', by: '王敏', st: 'partial', found: 9, bad: 2, why: '页面需要登录、识别设置已失效' }], items: [
        it(41, '冬季签证申请高峰期办理提示', N + 'visa/20261126-01.html', 'pending'),
        it(42, '学生签证材料准备的五个常见误区', N + 'visa/20261125-07.html', 'pending', { col: '常见问题', imgFail: 2, imgs: 5 }),
        it(43, '2026年冬季英国访问签证材料清单更新', P + 'notice/1086.html', 'dup', { dupAt: '签证须知', dupId: 1088 }),
        it(44, '签证中心圣诞假期服务安排', P + 'notice/1091.html', 'dup', { dupAt: '通知公告', dupAudit: true, dupId: 1089 }),
        it(45, '历年签证政策调整回顾', P + 'notice/1077.html', 'pending', { col: '历史资讯', pub: '2025-12-03 09:00' }),
        it(46, '短期探亲签证邀请函填写说明', N + 'visa/20261122-03.html', 'saved', { col: '签证须知' }),
        it(47, '网站年度盘点专题', N + 'visa/special.html', 'ignored'),
        it(48, '', N + 'visa/vip-1120.html', 'failed', { why: '页面需要登录' }),
        it(49, '', P + 'notice/1080.html', 'failed', { why: '识别设置已失效' })
      ] },
      { id: 5, type: 'list', urls: [P + 'news/'], pages: 1, col: '新闻动态', mode: 'timed', plan: { f: 'day', n: 2, time: '08:00', days: [1], date: 1 }, on: true, dest: 'publish', free: false, run: 6, st: 'done', by: '王敏', at: '2026-11-30 08:00', runs: [
        { at: '2026-11-30 08:00', by: '定时', st: 'done', found: 2, bad: 0 },
        { at: '2026-11-29 08:00', by: '定时', st: 'failed', found: 0, bad: 0, why: '采集超时' },
        { at: '2026-11-28 14:10', by: '王敏', st: 'done', found: 1, bad: 0 },
        { at: '2026-11-28 08:00', by: '定时', st: 'partial', found: 3, bad: 1, why: '未识别到正文' }
      ], items: [
        it(51, '签证中心新增线上咨询时段', P + 'news/20261130-01.html', 'saved', { col: '新闻动态', auto: true, live: true, articleId: 1051, pub: '2026-11-30 07:10' }),
        it(52, '护照照片采集要求更新', P + 'news/20261129-02.html', 'saved', { col: '新闻动态', auto: true, live: true, articleId: 1052, pub: '2026-11-29 16:30' }),
        it(53, '冬季办理高峰图解', P + 'news/20261128-01.html', 'pending', { col: '新闻动态', imgFail: 2, hold: '2 张图片失败' }),
        it(54, '页面跳转提示', P + 'news/20261127-03.html', 'pending', { col: '新闻动态', hold: '正文少于 100 字且无图片' }),
        it(55, '秋季开放日活动回顾', P + 'news/20261009-02.html', 'pending', { col: '新闻动态', pub: '2026-10-09 14:00', got: '2026-11-24 08:00', hold: '原文超过 30 天' })
      ] },
      { id: 3, type: 'article', urls: [N + 'a/1102.html'], col: '签证须知', st: 'done', by: '李静', at: '2026-11-29 09:41', runs: [{ at: '2026-11-29 09:41', by: '李静', st: 'done', found: 1, bad: 0 }], items: [
        it(31, '商务签证办理时间说明', N + 'a/1102.html', 'saved', { col: '签证须知' })
      ] },
      { id: 2, type: 'list', urls: [P + 'archive/'], pages: 1, col: '通知公告', st: 'failed', by: '陈晓', at: '2026-11-28 16:05', why: '对方网站拒绝访问', runs: [{ at: '2026-11-28 16:05', by: '陈晓', st: 'failed', found: 0, bad: 0, why: '对方网站拒绝访问' }], items: [] },
      { id: 7, type: 'list', link: true, urls: [N + 'world/'], pages: 1, col: '新闻动态', mode: 'timed', plan: { f: 'week', n: 2, time: '09:00', days: [1, 5], date: 1 }, on: true, dest: 'publish', free: true, run: 3, st: 'done', by: '李静', at: '2026-11-27 09:00', runs: [{ at: '2026-11-27 09:00', by: '定时', st: 'done', found: 2, bad: 0 }], items: [
        it(71, '各地签证中心冬季开放时间一览', N + 'world/20261126-09.html', 'saved', { col: '新闻动态', auto: true, live: true, articleId: 1071 }),
        it(72, '国际旅行服务年度回顾', N + 'world/20261002-04.html', 'pending', { col: '新闻动态', got: '2026-11-25 09:00', wasIgnored: true, hold: '曾忽略' })
      ] },
      { id: 8, type: 'list', urls: [N + 'drafts/'], pages: 1, col: '通知公告', dest: 'draft', st: 'done', by: '王敏', at: '2026-11-30 10:30', items: [] },
      { id: 6, type: 'list', urls: [P + 'bulletin/'], pages: 1, col: '通知公告', mode: 'timed', plan: { f: 'hour', n: 6, time: '08:00', days: [1], date: 1 }, on: false, stop: '连续失败 14 次', run: 20, st: 'failed', why: '对方网站拒绝访问', by: '陈晓', at: '2026-11-25 06:00', runs: [
        { at: '2026-11-25 06:00', by: '定时', st: 'failed', found: 0, bad: 0, why: '对方网站拒绝访问' },
        { at: '2026-11-25 00:00', by: '定时', st: 'failed', found: 0, bad: 0, why: '对方网站拒绝访问' }
      ], items: [] },
      { id: 1, type: 'article', urls: [P + 'notice/1040.html', P + 'notice/1041.html'], col: '通知公告', st: 'done', by: '王敏', at: '2026-11-20 11:12', runs: [{ at: '2026-11-20 11:12', by: '王敏', st: 'done', found: 2, bad: 0 }], items: [
        it(11, '签证缴费方式调整说明', P + 'notice/1040.html', 'expired'),
        it(12, '签证照片规格要求', P + 'notice/1041.html', 'saved')
      ] }
    ] };
  }
  var db;
  try { db = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
  if (!db) {
    db = seed();
    db.tasks.forEach(function (t) { t.items.forEach(function (i) { i.got = i.got || t.at; }); });
  }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} badge(); }
  // 左侧菜单显示待处理数量
  function badge() {
    var nav = document.querySelector('[data-nav-key="collect"]'), n = todo().length;
    if (!nav) return;
    var el = nav.querySelector('.nav-count');
    if (!el) { el = document.createElement('span'); el.className = 'nav-count'; nav.appendChild(el); }
    el.textContent = n > 99 ? '99+' : n; el.hidden = !n;
  }

  var POOL = ['旅游签证资金证明要求', '签证预约改期操作说明', '家庭团聚签证材料清单', '签证结果查询方式', '护照有效期要求说明', '签证申请表填写指引'];
  function norm(u) {
    var x = new URL(u); x.hash = '';
    Array.from(x.searchParams.keys()).forEach(function (k) { if (/^utm_/.test(k)) x.searchParams.delete(k); });
    x.searchParams.sort();
    return x.href.replace(/\/(?=$|\?)/, '');
  }
  function savedAt(u) {
    var hit = null;
    db.tasks.forEach(function (t) { t.items.forEach(function (i) { if (i.st === 'saved' && (!i.articleId || linked(i)) && norm(i.url) === norm(u)) hit = i; }); });
    return hit;
  }
  function host(u) { return new URL(u).host; }
  // 模拟网站的第二种版式
  function alt(u) { return /1080|special/.test(u); }
  function titleOf(u) {
    var t = '';
    db.tasks.forEach(function (x) { x.items.forEach(function (i) { if (i.url === u && i.raw) t = i.raw; }); });
    return t || POOL[u.split('').reduce(function (a, c) { return a + c.charCodeAt(0); }, 0) % POOL.length];
  }
  // 示例长文章，图片为占位图；noImg 为下载失败的张数
  function fig(text, h) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="' + h + '"><rect width="100%" height="100%" fill="#e6e8ee"/><path d="M0 ' + h + 'L260 ' + h * 0.45 + ' 430 ' + h * 0.75 + ' 560 ' + h * 0.55 + ' 800 ' + h + 'z" fill="#cfd3de"/><circle cx="640" cy="' + h * 0.25 + '" r="34" fill="#cfd3de"/><text x="400" y="' + h * 0.3 + '" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#8c93a3">示例图片 800 × ' + h + '</text></svg>';
    return '<figure><img alt="' + text + '" style="max-width:100%;display:block" src="data:image/svg+xml,' + encodeURIComponent(svg) + '"><figcaption style="text-align:center;color:#8c8c8c;font-size:12px">' + text + '</figcaption></figure>';
  }
  function article(title, kind, noImg) {
    var p = function (t) { return '<p>' + t + '</p>'; }, h = function (t) { return '<h4>' + t + '</h4>'; };
    if (kind === 'short') return p('页面正在跳转，请稍候。');
    var out = kind === 'alt' ? [
      p('本专题围绕「' + title + '」整理了办理前、办理中和办理后的常见事项，供办理人员参考。内容会随实际情况调整，办理前请再次核对。'),
      fig('专题示意图', 380), h('办理前'),
      p('材料分为基础材料与补充材料两类。基础材料须全部提交，补充材料按实际情况提供。建议提前准备原件和复印件各一份，复印件使用 A4 纸，内容完整、清晰。'),
      p('如材料为其他语言，应附上翻译件，并注明翻译人员姓名、联系方式和翻译日期。翻译件与原件分开装订，便于核对。'),
      h('办理中'), p('到达办理地点后，先到取号处取号，再按叫号顺序到窗口提交材料。工作人员核对无误后，会出具受理回执，请妥善保管。'),
      fig('办理窗口示意图', 320), p('如需补充材料，工作人员会当场说明。请在规定时间内补齐，逾期未补的，需要重新预约。'),
      h('办理后'), p('可凭回执编号查询进度。结果出来后，可选择自取或邮寄，邮寄地址请填写完整，并保持电话畅通。')
    ] : [
      p('为方便申请人提前做好准备，现就「' + title + '」有关事项说明如下。请在出行前至少四周提交申请，节假日前后为办理高峰期，所需时间可能延长。'),
      p('申请材料须真实、完整，复印件应清晰可辨。如需更改预约时间，请提前两个工作日在线办理，未按时到场的预约将自动取消。'),
      fig('办理大厅示意图', 420), h('一、所需材料'),
      p('申请人应根据自身情况准备材料。基础材料为必交项，缺少任何一项都无法受理；补充材料用于说明行程安排和资金情况，材料越充分，核对越快。'),
      '<ul style="padding-left:24px"><li>有效期六个月以上的护照原件，至少有两页空白页。</li><li>近六个月内拍摄的白底彩色照片两张。</li><li>填写完整并签名的申请表。</li><li>往返行程安排和住宿说明。</li><li>近三个月的资金往来记录。</li></ul>',
      h('二、办理流程'), p('申请分为在线填表、预约、现场提交、等待结果四步。填表时请与护照信息保持一致，姓名、出生日期、护照号码填写错误的，需要重新提交。'),
      fig('办理流程示意图', 340),
      p('现场提交时，请提前十五分钟到达，携带预约确认单和全部材料。大件行李不能带入，陪同人员在等候区等候。老人和行动不便的人员，可向现场工作人员申请协助。'),
      h('三、办理时间'), '<table border="1" cellpadding="8" style="border-collapse:collapse;width:100%;border-color:#e8e8e8"><tr><th>办理方式</th><th>所需时间</th><th>适用情况</th></tr><tr><td>普通</td><td>15 个工作日</td><td>一般出行</td></tr><tr><td>加急</td><td>5 个工作日</td><td>行程已确定</td></tr><tr><td>特急</td><td>2 个工作日</td><td>紧急事项</td></tr></table>',
      p('以上时间从材料受理的次日起计算，不含周末和节假日。材料需要补充的，从补齐之日起重新计算。'),
      h('四、注意事项'), p('请通过正规渠道预约和缴费，不要把个人信息和证件交给陌生人代办。办理过程中如有疑问，可在工作时间咨询现场工作人员。'),
      fig('等候区示意图', 300), p('以上内容为演示用的示例文章，不代表任何机构的实际规定。')
    ];
    var gone = noImg || 0;
    return out.filter(function (x) { return !(x.indexOf('<figure') === 0 && gone-- > 0); }).join('');
  }
  // 网址含 fail 时模拟失败，便于演示
  function fetchOne(t, i) {
    i.got = '2026-11-30 16:00';
    if (/fail/.test(i.url)) { i.st = 'failed'; i.why = '网址无法访问'; return; }
    var r = db.rules[host(i.url)];
    i.ruleIssue = false;
    if (!r) { i.st = 'failed'; i.why = '文章所在域名未设置识别规则'; return; }
    var ex = window.Collect && Collect.extractByRule ? Collect.extractByRule(i.url, r) : null;
    if (ex) {
      if (!ex.title.ok || (!t.link && !ex.body.ok)) { i.st = 'failed'; i.why = '识别设置已失效'; return; }
      i.raw = ex.title.val; i.title = ex.title.val;
      i.body = t.link ? '' : ex.body.val;
      i.pub = ex.time.ok && !ex.time.skipped ? ex.time.val : '';
      i.source = ex.source.ok && !ex.source.skipped ? ex.source.val : '';
      i.ruleIssue = !!ex.ruleIssue;
    } else if (alt(i.url)) {
      i.st = 'failed'; i.why = '识别设置已失效'; return;
    }
    i.col = i.col || t.col;
    var at = savedAt(i.url);
    i.dupAt = at ? at.col : ''; i.dupId = at ? at.articleId : 0;
    i.dupAudit = at ? status(at) === '审核中' : false;
    i.st = at ? 'dup' : 'pending';
    delete i.why;
  }
  function plan(t) {
    var q = [];
    t.urls.forEach(function (u) {
      if (t.type === 'article' || /fail/.test(u)) q.push(u);
      else for (var n = 1; n <= Math.min(3 * t.pages, 12); n++) q.push(norm(u).replace(/\/?$/, '/') + n + '.html');
    });
    return q.slice(0, 200);
  }
  function start(t, by) {
    if (by !== '定时' && permissionError(t)) return;
    t.log = { at: '2026-11-30 16:00', by: by || '超级管理员', found: 0, bad: 0 }; t.at = t.log.at;
    t.run = (t.run || 0) + 1;
    if (t.mode === 'timed') {
      // 定时采集：只抓没抓过的
      t.known = {}; t.queue = [];
      t.urls.forEach(function (u) { if (/fail/.test(u)) t.queue.push(u); else for (var n = 1; n <= 3; n++) t.queue.push(norm(u).replace(/\/?$/, '/') + 'r' + t.run + '-' + n + '.html'); });
      t.total = t.queue.length; t.st = 'queued'; delete t.why; delete t.rest; return save();
    }
    var kept = t.items.filter(function (i) { return i.st === 'saved' || i.st === 'ignored'; });
    // 上次停止时没抓的，接着抓
    var old = t.items.filter(function (i) { return kept.indexOf(i) < 0; }).map(function (i) { return i.url; }).concat(t.rest || []);
    old = old.filter(function (u, k) { return old.indexOf(u) === k; });
    var has = kept.map(function (i) { return norm(i.url); });
    t.queue = (old.length && !t.dirty ? old : plan(t)).filter(function (u) { return has.indexOf(norm(u)) < 0; });
    t.known = {};
    t.items.forEach(function (i) { t.known[i.url] = { seen: true, raw: i.raw, dupAt: i.dupAt, dupAudit: i.dupAudit, firstBatch: i.firstBatch }; });
    // 停止时没重新抓到的，恢复原来的
    t.prev = t.items.filter(function (i) { return kept.indexOf(i) < 0; });
    delete t.dirty; delete t.rest; t.total = t.queue.length; t.items = kept; t.st = 'queued'; delete t.why; save();
  }
  // 停止采集：已抓到的保留；首次采集没抓完的，下次仍按首次采集处理
  function stop(t) {
    if (t.st !== 'queued' && t.st !== 'running') return;
    if (t.run === 1 || t.fresh) t.fresh = true;
    t.items = t.items.concat((t.prev || []).filter(function (i) { return t.queue.indexOf(i.url) > -1; }));
    var kept = t.items.map(function (i) { return i.url; });
    t.rest = t.queue.filter(function (u) { return kept.indexOf(u) < 0; }); t.queue = []; delete t.prev;
    t.st = t.log.st = 'halted'; t.log.why = '手动停止';
    t.runs = [t.log].concat(t.runs || []).slice(0, 20); delete t.log; save();
  }
  function askStop(t, then) {
    UI.confirm('停止采集', '已抓到的 <b>' + (t.log ? t.log.found : 0) + '</b> 篇保留，其余不再抓取。' + (t.mode === 'timed' ? '<br>下次仍按计划采集。' : ''), function () { stop(t); then(); }, { danger: true, ok: '停止' });
  }
  // 未入库的文章抓取满 7 天过期，返回剩余天数（向上取整）
  function daysLeft(i) {
    return Math.ceil((new Date(i.got.replace(' ', 'T')).getTime() + 7 * 86400000 - NOW) / 86400000);
  }
  // 栏目的上级路径，如「签证服务 / 签证须知」
  function colPath(name) {
    var k = COLUMNS.findIndex(function (c) { return c.name === name; });
    if (k < 0) return name;
    var out = [name];
    for (var j = k - 1, l = COLUMNS[k].level; j >= 0 && l > 1; j--) if (COLUMNS[j].level < l) { out.unshift(COLUMNS[j].name); l = COLUMNS[j].level; }
    return out.join(' / ');
  }
  function colOrder(name) { return COLUMNS.findIndex(function (c) { return c.name === name; }); }
  function taskOf(i) { return db.tasks.find(function (t) { return t.items.indexOf(i) > -1; }); }
  function todo() {
    return db.tasks.flatMap(function (t) { return t.items; }).filter(function (i) { return i.st === 'pending' || i.st === 'dup'; });
  }
  // 定时计划：hour 每隔 n 小时（自 0 点起算）、day、week（days 1–7）、month（date 1–31，当月没有则取最后一天）
  var WEEK = ['一', '二', '三', '四', '五', '六', '日'], NOW = new Date(2026, 10, 30, 16, 0);
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function planText(p) {
    if (p.f === 'hour') return '每隔 ' + p.n + ' 小时';
    if (p.f === 'week') return (p.days.length === 7 ? '每天 ' : '每周' + p.days.map(function (d) { return WEEK[d - 1]; }).join('、') + ' ') + p.time;
    return (p.f === 'month' ? '每月 ' + p.date + ' 日 ' : '每天 ') + p.time;
  }
  function nextRun(p) {
    var d;
    if (p.f === 'hour') {
      d = new Date(NOW); d.setMinutes(0); do d.setHours(d.getHours() + 1); while (d.getHours() % p.n);
    } else {
      var hm = p.time.split(':');
      for (var i = 0; i < 70; i++) {
        d = new Date(2026, 10, 30 + i, +hm[0], +hm[1]);
        var last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
        var hit = p.f === 'day' || (p.f === 'week' ? p.days.indexOf(d.getDay() || 7) > -1 : d.getDate() === Math.min(p.date, last));
        if (hit && d > NOW) break;
      }
    }
    return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes());
  }
  // 自动发布：不满足条件的留在待入库
  function canSave(col) {
    return COLUMNS.some(function (c) { return c.name === col && c.model === '文章系统' && c.auth; });
  }
  function permissionError(task) {
    if (!task.dest || task.dest === 'manual') return '';
    if (!INGEST || !ADD || !canSave(task.col)) return '须有入库、文章新增权限和目标栏目授权';
    return task.dest === 'publish' && !PERM ? '没有自动发布设置权限' : '';
  }
  function contentData(t, i) {
    return { title: i.title, col: i.col || t.col, pub: Content.originalTime(i.pub), url: i.url,
      body: t.link ? '' : (i.body || article(i.raw || i.title, i.short ? 'short' : '', i.imgFail)),
      summary: t.link ? '' : (i.summary || ''), source: i.source, by: t.by, linkOnly: !!t.link, link: t.link ? i.url : '' };
  }
  function blockers(t, i) {
    var sameUrl = db.tasks.flatMap(function (task) { return task.items; }).filter(function (row) {
      return row !== i && norm(row.url) === norm(i.url);
    });
    var ignored = i.wasIgnored || db.blocked.includes(norm(i.url)) || sameUrl.some(function (row) { return row.st === 'ignored'; });
    var deleted = i.wasDeleted || sameUrl.some(function (row) { return row.st === 'saved' && row.articleId && !linked(row); });
    var col = i.col || t.col;
    var column = COLUMNS.find(function (entry) { return entry.name === col; });
    var original = Content.originalTime(i.pub);
    return [
      [1, i.firstBatch, '首次采集'],
      [2, deleted, '曾入库后删除'],
      [2, ignored, '曾忽略'],
      [3, !t.link && i.imgFail, '图片下载失败'],
      [3, !t.link && i.attachmentFail, '附件下载失败'],
      [4, !t.link && i.short, '正文少于 100 字且无图片'],
      [5, new TextEncoder().encode(String(i.title || '').trim()).length > 2000, '标题超长'],
      [5, !column, '目标栏目已删除'],
      [5, column && !canSave(col), '无目标栏目授权'],
      [5, t.dest === 'publish' && i.extensionMissing, '扩展字段校验不通过'],
      // 原因文字记下拦截当时的阈值，之后改阈值不影响已有记录
      [6, !(t.link && t.type === 'list') && original && Content.time(original) < NOW - (t.maxAge || 30) * 86400000, '原文超过 ' + (t.maxAge || 30) + ' 天'],
      [7, (t.todayPublished || 0) >= (t.dailyCap || 50), '已达单日 ' + (t.dailyCap || 50) + ' 篇上限'],
      [8, i.ruleIssue, '识别设置异常']
    ].filter(function (entry) {
      return entry[1] && (t.dest === 'publish' || [2, 3, 4, 5, 8].includes(entry[0]));
    }).map(function (entry) { return entry[2]; });
  }
  function autoSave(t, i) {
    if (!t.dest || t.dest === 'manual' || (i.st !== 'pending' && i.st !== 'dup')) return;
    var reasons = blockers(t, i);
    if (permissionError(t)) reasons.push(permissionError(t));
    if (i.st === 'dup' || reasons.length) {
      i.hold = reasons.join('；');
      return;
    }
    put(t, i, true);
  }
  function put(t, i, automatic) {
    i.st = 'saved'; delete i.hold;
    var data = contentData(t, i), item = Content.create(data);
    i.articleId = item.id;
    i.auto = automatic && t.dest === 'publish';
    if (i.auto) {
      Content.publish(item, data, AUDIT && !t.free);
      t.todayPublished = (t.todayPublished || 0) + 1; // 送审的也计入当天上限
    }
    db.tasks.forEach(function (x) {
      x.items.forEach(function (j) {
        if (j !== i && j.st === 'pending' && norm(j.url) === norm(i.url)) {
          j.st = 'dup'; j.dupAt = i.col; j.dupAudit = !!item.review; j.dupId = item.id; delete j.hold;
        }
      });
    });
  }
  function linked(i) {
    return Content.records.find(function (item) { return item.id === i.articleId; });
  }
  function status(i) {
    var item = linked(i);
    if (i.articleId && !item) return '未发布';
    if (item) return item.review ? '审核中' : item.state === 'published' && i.auto ? '自动发布' :
      item.scheduled ? '未发布' : Content.label(item);
    if (i.wait) return '审核中';
    return i.off ? '未发布' : i.live ? (i.auto ? '自动发布' : '已发布') : '草稿';
  }
  function outcome(t) {
    if (t.dest === 'draft') return '存为「草稿」';
    if (t.dest !== 'publish') return '留在「待入库」';
    return AUDIT && !t.free ? '进入内容审核，通过后上线' : '直接上线';
  }
  function seedCases() {
    var definitions = [
      ['冬季来英探亲签证预约须知', {firstBatch: true}],
      ['英国签证递交窗口服务时间', {st: 'dup', dupAt: '签证须知', dupId: 1090}],
      ['伦敦签证中心交通及停车指引', {imgFail: 2}],
      ['曼彻斯特签证中心联系方式', {short: true}],
      ['英国短期商务签证材料更新', {col: '内部资料'}],
      ['爱丁堡签证中心秋季服务安排', {pub: '2025-10-15 09:00'}],
      ['英格兰签证中心预约系统维护通知', {}, {todayPublished: 50}],
      ['英国签证申请材料清单', {ruleIssue: true}],
      ['留学签证申请防骗提醒', {body: '最快办结，代办包过。'}],
      ['英国留学签证翻译材料要求', {extensionMissing: true}],
      ['伦敦签证咨询服务安排', {}],
      ['境外领事证件补办流程', {wasDeleted: true}],
      ['签证中心会展服务指南', {wasIgnored: true}]
    ];
    db.tasks.filter(function (t) { return t.id === 5 || t.id === 8; }).forEach(function (task) {
      definitions.forEach(function (test, index) {
        var item = it(task.id * 100 + index, test[0], 'https://samples.example.com/' + task.id + '/' + index, 'pending',
          Object.assign({ col: task.col, got: task.at, pub: '2026-11-29 09:30' }, test[1]));
        autoSave(Object.assign({}, task, { free: task.id === 5 ? false : task.free }, test[2]), item);
        task.items.push(item);
      });
    });
    // 已入库的示例都对应一篇草稿
    db.tasks.forEach(function (t) { t.items.forEach(function (i) { if (i.st === 'saved' && !i.articleId) i.articleId = Content.create(contentData(t, i)).id; }); });
    db.scenarios = true;
    save();
  }
  // 删除任务，忽略记录按站点保留
  function drop(t) {
    t.items.forEach(function (i) { if (i.st === 'ignored') db.blocked.push(norm(i.url)); });
    db.tasks.splice(db.tasks.indexOf(t), 1); save();
  }
  // 改网址、改网址类型或调大采集页数，下次视同首次采集
  function widened(o, v) {
    var had = o.urls.map(norm);
    return v.type !== o.type || v.pages > o.pages || v.urls.some(function (u) { return had.indexOf(norm(u)) < 0; });
  }
  function settle(t) {
    if (t.rest) { t.st = 'halted'; return; }
    var bad = t.items.filter(function (i) { return i.st === 'failed'; }).length;
    t.st = !bad ? 'done' : bad === t.items.length ? 'failed' : 'partial';
    if (t.st === 'done') delete t.why;
  }
  function tick() {
    var moved = false;
    db.tasks.forEach(function (t) {
      if (t.st === 'queued') { t.st = 'running'; moved = true; }
      else if (t.st === 'running') {
        moved = true;
        if (t.queue.length) {
          var url = t.queue.shift();
          var i = Object.assign({ id: ++db.seq, url: url, title: '' }, t.known[url]);
          if (t.type === 'list' && (t.run === 1 || t.fresh)) i.firstBatch = true;
          fetchOne(t, i);
          if (t.mode === 'timed' && !t.link && /-2\.html$/.test(url)) i.imgFail = 2;
          autoSave(t, i); t.items.unshift(i);
          t.log.found++; if (i.st === 'failed') { t.log.bad++; t.log.why = i.why; }
        }
        if (!t.queue.length) {
          settle(t); delete t.fresh; delete t.prev;
          t.log.st = !t.log.bad ? 'done' : t.log.bad === t.log.found ? 'failed' : 'partial';
          t.runs = [t.log].concat(t.runs || []).slice(0, 20); delete t.log;
        }
      }
    });
    if (moved) save();
    return moved;
  }
  function tree(el, sel) {
    el.innerHTML = COLUMNS.map(function (c) {
      var why = c.model !== '文章系统' ? c.model : !c.auth ? '无栏目授权' : '';
      return '<div class="tree-node l' + c.level + (why ? ' disabled' : '') + (c.name === sel ? ' selected' : '') + '"' + (why ? '' : ' data-col="' + c.name + '"') + '>' + c.name + (why ? '<span class="reason">' + why + '</span>' : '') + '</div>';
    }).join('') + '<div class="tree-empty" hidden>没有匹配的栏目</div>';
    var box = el.previousElementSibling, nodes = Array.from(el.querySelectorAll('.tree-node'));
    if (!box || !box.matches('.tree-search')) {
      el.insertAdjacentHTML('beforebegin', '<input class="form-input tree-search" placeholder="搜索栏目" aria-label="搜索栏目">');
      box = el.previousElementSibling;
    }
    box.value = '';
    // 命中的栏目连同上级一起显示，已选的始终显示
    box.oninput = function () {
      var key = box.value.trim().toLowerCase(), hits = 0;
      nodes.forEach(function (x) { x.hidden = true; });
      nodes.forEach(function (x, k) {
        var hit = COLUMNS[k].name.toLowerCase().indexOf(key) > -1; if (hit) hits++;
        if (!hit && !x.classList.contains('selected')) return;
        x.hidden = false;
        for (var j = k - 1, l = COLUMNS[k].level; j >= 0 && l > 1; j--) if (COLUMNS[j].level < l) { nodes[j].hidden = false; l = COLUMNS[j].level; }
      });
      el.querySelector('.tree-empty').hidden = hits > 0;
    };
    el.onclick = function (e) {
      var n = e.target.closest('[data-col]'); if (!n) return;
      el.querySelectorAll('.selected').forEach(function (x) { x.classList.remove('selected'); });
      n.classList.add('selected');
    };
  }
  function picked(el) { var n = el.querySelector('.selected'); return n ? n.getAttribute('data-col') : ''; }

  if (!db.scenarios && PERM && INGEST && ADD) seedCases();

  window.Collect = {
    db: db, save: save, start: start, tick: tick, tree: tree, picked: picked, norm: norm, host: host, alt: alt, titleOf: titleOf, article: article, plan: plan, fetchOne: fetchOne, settle: settle,
    audit: AUDIT, TZ: 'UTC+8', drop: drop, askStop: askStop, badge: badge, widened: widened, planText: planText, nextRun: nextRun, perm: PERM, ingest: INGEST, add: ADD, put: put, outcome: outcome, status: status, linked: linked, permissionError: permissionError,
    canSave: canSave, daysLeft: daysLeft, taskOf: taskOf, todo: todo, columns: COLUMNS, colPath: colPath, colOrder: colOrder,
    TASK: { queued: ['排队中', 'muted'], running: ['采集中', 'info'], done: ['已完成', 'ok'], partial: ['部分失败', 'warn'], halted: ['已停止', 'muted'], failed: ['失败', 'err'] },
    ITEM: { pending: ['待入库', 'info'], dup: ['重复', 'warn'], saved: ['已入库', 'ok'], ignored: ['已忽略', 'muted'], failed: ['采集失败', 'err'], expired: ['已过期', 'muted'] }
  };
})();
