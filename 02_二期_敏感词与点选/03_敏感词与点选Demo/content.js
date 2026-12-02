(function () {
  'use strict';
    var cats = [
      { id: 'pol', n: '政治', b: 1, base: 312 }, { id: 'ter', n: '暴恐', b: 1, base: 146 }, { id: 'porn', n: '涉黄', b: 1, base: 205 },
      { id: 'ill', n: '违法违规', b: 1, base: 268 }, { id: 'ad', n: '广告极限词', b: 1, base: 306 },
      { id: 'u1', n: '医疗用语', b: 0, base: 0 }, { id: 'u2', n: '金融理财', b: 0, base: 0 },
      { id: 'other', n: '其他', b: 1, base: 0 }
    ];
    var rows = [
      { w: '代办包过', c: 'ad', s: 'block', on: 1, hit: 9, note: '中介违规承诺', by: '周岚', at: '2026-11-20 10:12' },
      { w: '100%出签', c: 'ad', s: 'block', on: 1, hit: 6, note: '', by: '周岚', at: '2026-11-20 10:12' },
      { w: '内部渠道', c: 'ill', s: 'warn', on: 1, hit: 11, note: '警示性用法较多，人工复核', by: '周岚', at: '2026-11-18 16:40' },
      { w: '最快', c: 'ad', s: 'warn', on: 1, hit: 14, note: '官方「优先服务」可保留', by: '周岚', at: '2026-11-18 16:40' },
      { w: '免面签', c: 'ill', s: 'block', on: 1, hit: 2, note: '', by: '赵磊', at: '2026-11-12 09:00' },
      { w: '假材料', c: 'ill', s: 'warn', on: 1, hit: 3, note: '提醒类文章常用', by: '赵磊', at: '2026-11-12 09:00' },
      { w: '保证通过', c: 'ad', s: 'block', on: 1, hit: 1, note: '', by: '赵磊', at: '2026-11-10 14:22' },
      { w: '第一品牌', c: 'ad', s: 'warn', on: 0, hit: 0, note: '暂不启用', by: '赵磊', at: '2026-11-10 14:22' },
      { w: '枪支', c: 'ter', s: 'block', on: 1, hit: 0, note: '', by: '系统初始化', at: '2026-11-01 00:00' },
      { w: '根治', c: 'u1', s: 'warn', on: 1, hit: 0, note: '医疗广告用语', by: '赵磊', at: '2026-11-08 11:30' },
      { w: '赌博网站', c: 'ill', s: 'block', on: 1, hit: 0, note: '', by: '系统初始化', at: '2026-11-01 00:00' }
    ];
  var audit = new URLSearchParams(location.search).get('audit') !== '0';
  var labels = { draft: '草稿', unpublished: '未发布', published: '已发布' };
  var fields = {
    title: '标题', subtitle: '副标题', keywords: '关键字', summary: '概要', body: '详细内容',
    extSingle: '扩展字段（单行文本）', extMulti: '扩展字段（多行文本）', extRich: '扩展字段（富文本）'
  };
  function read(key, fallback) {
    try { return JSON.parse(sessionStorage.getItem(key)) || fallback; }
    catch (_) { return fallback; }
  }
  function write(key, value) { sessionStorage.setItem(key, JSON.stringify(value)); }
  var words = read('phase1-words', { cats: cats, rows: rows });
  var records = read('phase1-articles-v5', [
    { id: 1083, title: '短期探亲签证办理流程说明', subtitle: '材料准备、预约递签到取件的完整步骤', col: '办理流程', state: 'draft', by: '陈晓', sort: 121, code: 'visa-visit-guide', source: '伦敦签证中心', keywords: '探亲签证、办理流程', tags: ['推荐'], summary: '本文介绍短期探亲签证从材料准备到取件的流程，通过内 部 渠 道 递交的申请不予受理。', body: '<p>一、准备材料：护照原件、在职证明、邀请人身份证明复印件及近 6 个月银行流水。</p><p>二、在线填表并预约递签时间，预约成功后打印确认单。</p><p>三、请勿轻信所谓内部渠道，内部渠道可能导致材料泄露。</p><p>四、任何声称代办包过、１００％出签的中介均与本中心无关，请以官方公告为准。</p>' },
    { id: 1084, title: '学生签证常见问题汇总', col: '常见问题', state: 'published', by: '王敏', top: true, pv: 3281, sort: 118, code: 'student-visa-faq', tags: ['最新', '热门'], pushTo: ['签证须知'], pub: '2026-11-24T16:02', body: '<p>标准审理周期为 15 个工作日，请以签证中心公布的材料清单为准。</p>', qualified: true },
    { id: 1085, title: '冬季证件咨询服务安排', col: '通知公告', state: 'unpublished', sort: 120, pub: '2026-11-23T08:30', by: '李静', body: '<p>请通过服务中心预约咨询。</p>', qualified: true, withdrawn: true },
    { id: 1086, title: '签证服务中心周末开放通知', col: '新闻动态', state: 'unpublished', scheduled: true, sort: 119, pub: futureDate(), by: '王敏', qualified: true, body: '<p>周末咨询按预约顺序办理。</p>' },
    { id: 1051, title: '签证中心新增线上咨询时段', col: '新闻动态', state: 'published', pub: '2026-11-30T07:10', by: '王敏', qualified: false, source: '示例政策网', body: '<p>签证中心已增加线上咨询时段，可预约工作日咨询。</p>' },
    { id: 1052, title: '护照照片采集要求更新', col: '新闻动态', state: 'published', pub: '2026-11-29T16:30', by: '王敏', qualified: false, body: '<p>请按照最新照片规格提交申请。</p>' },
    { id: 1071, title: '各地签证中心冬季开放时间一览', col: '新闻动态', state: 'published', pub: '2026-11-26T10:20', by: '李静', qualified: false, linkOnly: true, link: 'https://news.example.com/world/20261126-09.html' },
    { id: 1088, title: '2026年冬季英国访问签证材料清单', col: '签证须知', state: 'published', by: '王敏', pv: 1260, pub: '2026-11-18T10:00', qualified: true, body: '<p>申请人应提交护照原件、近六个月内的照片、申请表和近三个月的资金往来记录。</p><p>请在出行前至少三周提交申请。</p>' },
    { id: 1089, title: '签证中心圣诞假期服务安排', col: '通知公告', state: 'draft', by: '李静', body: '<p>圣诞假期期间，窗口暂停受理，线上咨询照常。</p>', review: { data: { title: '签证中心圣诞假期服务安排', col: '通知公告', by: '李静', keywords: '圣诞假期、服务安排', body: '<p>圣诞假期期间，窗口暂停受理，线上咨询照常。</p>', pub: '' }, hits: [], at: '2026-11-30T11:20' } },
    { id: 1090, title: '英国签证递交窗口服务时间', col: '签证须知', state: 'published', by: '陈晓', pv: 842, pub: '2026-11-12T09:20', qualified: true, body: '<p>递交窗口服务时间为工作日 9:00 至 16:00，请按预约时间到场。</p>' },
    { id: 1087, title: '冬季窗口服务安排', col: '通知公告', state: 'draft', by: '王敏', body: '<p>冬季窗口新增一组咨询席位。</p>', review: { data: { title: '冬季窗口服务安排', col: '通知公告', by: '王敏', keywords: '冬季窗口、咨询服务', tags: ['最新'], body: '<p>冬季窗口新增一组咨询席位，预约优先服务最快可当天答复。</p><p>请申请人携带有效证件按预约时段到场办理。</p>', pub: '' }, hits: [{ field: 'body', word: '最快', strategy: 'warn', reason: '引用窗口公布的当天答复服务。' }], at: '2026-11-30T14:30' } },
    { id: 1091, title: '关于圣诞假期签证中心营业时间调整的通知', col: '通知公告', state: 'published', by: '李静', pv: 1922, pub: '2026-11-20T09:30', qualified: true, tags: ['最新'], body: '<p>各位申请人：</p><p>圣诞假期期间，伦敦签证中心于 12 月 24 日至 12 月 26 日闭馆，12 月 27 日起恢复正常办公。</p>', review: { data: { title: '关于圣诞假期签证中心营业时间调整的通知', col: '通知公告', by: '李静', keywords: '营业时间、圣诞', tags: ['最新'], pub: '2026-11-20T09:30', body: '<p>各位申请人：</p><p>圣诞假期期间，伦敦签证中心于 12 月 24 日至 12 月 27 日闭馆，12 月 28 日起恢复正常办公。请勿轻信内部渠道代办预约。</p>' }, hits: [{ field: 'body', word: '内部渠道', strategy: 'warn', reason: '用于提醒申请人不要轻信非官方渠道，属于警示性表述。' }], at: '2026-11-30T15:10' } }
  ]);
  var logs = read('phase1-word-logs-v3', []);
  function format(date) {
    return new Date(date.getTime() + 8 * 3600000).toISOString().slice(0, 16);
  }
  function futureDate() { return format(new Date(Date.now() + 86400000)); }
  function time(value) { return value ? Date.parse(value.replace(' ', 'T') + '+08:00') : NaN; }
  function originalTime(value) {
    var raw = (value || '').trim().replace(' ', 'T');
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) raw += 'T00:00';
    var parsed = time(raw);
    return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw) && parsed <= Date.now() &&
      format(new Date(parsed)) === raw ? raw : '';
  }
  function save() { write('phase1-articles-v5', records); }
  function snapshot(item) {
    var data = Object.assign({}, item);
    ['id', 'state', 'review', 'scheduled', 'rejected', 'qualified', 'withdrawn'].forEach(function (key) { delete data[key]; });
    return data;
  }
  function label(a) { return a.review ? '审核中' : a.scheduled ? '定时中' : labels[a.state]; }
  function normal(value, rich) {
    if (rich) value = new DOMParser().parseFromString(value, 'text/html').body.textContent;
    var text = '', offsets = [];
    Array.from(value).reduce(function (offset, ch) {
      var code = ch.charCodeAt(0);
      var normalized = code >= 0xFF01 && code <= 0xFF5E ? String.fromCharCode(code - 0xFEE0) : ch;
      normalized = normalized.toLowerCase();
      if (!/^[\s\p{P}\p{S}\u200B-\u200D\uFEFF]+$/u.test(normalized)) {
        text += normalized;
        for (var index = 0; index < normalized.length; index++) offsets.push(offset);
      }
      return offset + ch.length;
    }, 0);
    return { text: text, original: value, offsets: offsets };
  }
  function detect(data, titleOnly) {
    var hits = [];
    Object.keys(fields).filter(function (key) { return !titleOnly || key === 'title'; }).forEach(function (key) {
      var input = normal(data[key] || '', key === 'body' || key === 'extRich');
      words.rows.filter(function (entry) { return entry.on; }).forEach(function (entry) {
        var token = normal(entry.w, false).text;
        if (!token) return;
        var contexts = [], position = -1;
        while ((position = input.text.indexOf(token, position + 1)) >= 0) {
          var start = input.offsets[position], last = input.offsets[position + token.length - 1];
          var end = last + (input.original.codePointAt(last) > 0xffff ? 2 : 1);
          contexts.push([input.original.slice(Math.max(0, start - 15), start), input.original.slice(start, end), input.original.slice(end, end + 15)]);
        }
        if (contexts.length) hits.push({ field: key, word: entry.w, strategy: entry.s, contexts: contexts,
          cat: words.cats.find(function (cat) { return cat.id === entry.c; })?.n || '其他' });
      });
    });
    return hits;
  }
  function log(data, hits, result, url) {
    var additions = hits.filter(function (hit) { return result !== '已阻断' || hit.strategy === 'block'; }).map(function (hit) {
      var fragment = hit.contexts[0];
      return [format(new Date()).replace('T', ' '), '英国伦敦中文站-新', data.id, data.title, '文章系统',
        url ? '系统' : '超级管理员', fields[hit.field], hit.word, hit.cat, result, hit.reason || '', fragment[0], fragment[2], url, fragment[1]];
    });
    logs.unshift.apply(logs, additions);
    write('phase1-word-logs-v3', logs);
  }
  function create(data) {
    var id = records.reduce(function (max, row) { return Math.max(max, row.id); }, 1090) + 1;
    var item = Object.assign({ state: 'draft' }, data, { id: id });
    records.unshift(item);
    save();
    return item;
  }
  function needsReview(item) {
    return audit && !(item.state === 'unpublished' && !item.scheduled && item.qualified);
  }
  function goLive(item) {
    item.state = 'published';
    item.withdrawn = false;
    item.scheduled = false;
    item.pub = item.pub || format(new Date());
  }
  function applyPublish(item, data) {
    Object.assign(item, data);
    item.rejected = false;
    if (item.state !== 'published' && time(item.pub) > Date.now()) {
      item.state = 'unpublished';
      item.scheduled = true;
    } else goLive(item);
  }
  function publish(item, data, hits, review) {
    data = Object.assign(snapshot(item), data);
    if (review) {
      item.review = { data: data, hits: hits, at: format(new Date()) };
      if (item.scheduled) item.scheduled = false;
      if (item.state === 'draft' || item.state === 'published') item.rejected = false;
    } else {
      applyPublish(item, data);
    }
    save();
  }
  function decide(item, approved) {
    var review = item.review;
    if (!review) return;
    delete item.review;
    if (approved) {
      applyPublish(item, review.data);
      item.qualified = true;
    } else {
      if (item.state !== 'published') Object.assign(item, review.data, { state: 'draft', qualified: false, scheduled: false });
      item.rejected = true;
    }
    save();
  }
  function offline(item) {
    if (item.review || item.state !== 'published') return;
    item.state = 'unpublished';
    item.withdrawn = true;
    item.rejected = false;
    save();
  }
  function tick() {
    var due = records.filter(function (item) { return item.scheduled && !item.review && time(item.pub) <= Date.now(); });
    if (!due.length) return false;
    due.forEach(goLive);
    save();
    return true;
  }
  window.Content = { audit: audit, fields: fields, words: words, records: records, logs: logs, label: label, detect: detect,
    log: log, snapshot: snapshot, create: create, time: time, originalTime: originalTime, tick: tick, save: save, needsReview: needsReview,
    publish: publish, decide: decide, offline: offline, saveWords: function () { write('phase1-words', words); } };
})();
