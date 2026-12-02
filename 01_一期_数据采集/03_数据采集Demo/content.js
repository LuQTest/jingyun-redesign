(function () {
  'use strict';
  var audit = new URLSearchParams(location.search).get('audit') !== '0';
  var labels = { draft: '草稿', unpublished: '未发布', published: '已发布' };
  function read(key, fallback) {
    try { return JSON.parse(sessionStorage.getItem(key)) || fallback; }
    catch (_) { return fallback; }
  }
  function write(key, value) { sessionStorage.setItem(key, JSON.stringify(value)); }
  var records = read('phase1-articles-v6', [
    { id: 1083, title: '短期探亲签证办理流程说明', subtitle: '材料准备、预约递签到取件的完整步骤', col: '办理流程', state: 'draft', by: '陈晓', sort: 121, code: 'visa-visit-guide', source: '伦敦签证中心', keywords: '探亲签证、办理流程', tags: ['推荐'], summary: '本文介绍短期探亲签证从材料准备、在线预约递签到取件的完整办理流程。', body: '<p>一、准备材料：护照原件、在职证明、邀请人身份证明复印件及近 6 个月银行流水。</p><p>二、在线填表并预约递签时间，预约成功后打印确认单。</p><p>三、按预约时段前往签证中心递交材料并采集指纹，受理后可通过官网查询进度。</p><p>四、审核完成后按通知时间携带回执单领取护照，请以官方公告为准。</p>' },
    { id: 1084, title: '学生签证常见问题汇总', col: '常见问题', state: 'published', by: '王敏', top: true, pv: 3281, sort: 118, code: 'student-visa-faq', tags: ['最新', '热门'], pushTo: ['签证须知'], pub: '2026-11-24T16:02', body: '<p>标准审理周期为 15 个工作日，请以签证中心公布的材料清单为准。</p>', qualified: true },
    { id: 1085, title: '冬季证件咨询服务安排', col: '通知公告', state: 'unpublished', sort: 120, pub: '2026-11-23T08:30', by: '李静', body: '<p>请通过服务中心预约咨询。</p>', qualified: true, withdrawn: true },
    { id: 1086, title: '签证服务中心周末开放通知', col: '新闻动态', state: 'unpublished', scheduled: true, sort: 119, pub: futureDate(), by: '王敏', qualified: true, body: '<p>周末咨询按预约顺序办理。</p>' },
    { id: 1051, title: '签证中心新增线上咨询时段', col: '新闻动态', state: 'published', pub: '2026-11-30T07:10', by: '王敏', qualified: false, source: '示例政策网', body: '<p>签证中心已增加线上咨询时段，可预约工作日咨询。</p>' },
    { id: 1052, title: '护照照片采集要求更新', col: '新闻动态', state: 'published', pub: '2026-11-29T16:30', by: '王敏', qualified: false, body: '<p>请按照最新照片规格提交申请。</p>' },
    { id: 1071, title: '各地签证中心冬季开放时间一览', col: '新闻动态', state: 'published', pub: '2026-11-26T10:20', by: '李静', qualified: false, linkOnly: true, link: 'https://news.example.com/world/20261126-09.html' },
    { id: 1088, title: '2026年冬季英国访问签证材料清单', col: '签证须知', state: 'published', by: '王敏', pv: 1260, pub: '2026-11-18T10:00', qualified: true, body: '<p>申请人应提交护照原件、近六个月内的照片、申请表和近三个月的资金往来记录。</p><p>请在出行前至少三周提交申请。</p>' },
    { id: 1089, title: '签证中心圣诞假期服务安排', col: '通知公告', state: 'draft', by: '李静', body: '<p>圣诞假期期间，窗口暂停受理，线上咨询照常。</p>', review: { data: { title: '签证中心圣诞假期服务安排', col: '通知公告', by: '李静', keywords: '圣诞假期、服务安排', body: '<p>圣诞假期期间，窗口暂停受理，线上咨询照常。</p>', pub: '' }, at: '2026-11-30T11:20' } },
    { id: 1090, title: '英国签证递交窗口服务时间', col: '签证须知', state: 'published', by: '陈晓', pv: 842, pub: '2026-11-12T09:20', qualified: true, body: '<p>递交窗口服务时间为工作日 9:00 至 16:00，请按预约时间到场。</p>' },
    { id: 1087, title: '冬季窗口服务安排', col: '通知公告', state: 'draft', by: '王敏', body: '<p>冬季窗口新增一组咨询席位。</p>', review: { data: { title: '冬季窗口服务安排', col: '通知公告', by: '王敏', keywords: '冬季窗口、咨询服务', tags: ['最新'], body: '<p>冬季窗口新增一组咨询席位，预约咨询服务可当天答复。</p><p>请申请人携带有效证件按预约时段到场办理。</p>', pub: '' }, at: '2026-11-30T14:30' } },
    { id: 1091, title: '关于圣诞假期签证中心营业时间调整的通知', col: '通知公告', state: 'published', by: '李静', pv: 1922, pub: '2026-11-20T09:30', qualified: true, tags: ['最新'], body: '<p>各位申请人：</p><p>圣诞假期期间，伦敦签证中心于 12 月 24 日至 12 月 26 日闭馆，12 月 27 日起恢复正常办公。</p>', review: { data: { title: '关于圣诞假期签证中心营业时间调整的通知', col: '通知公告', by: '李静', keywords: '营业时间、圣诞', tags: ['最新'], pub: '2026-11-20T09:30', body: '<p>各位申请人：</p><p>圣诞假期期间，伦敦签证中心于 12 月 24 日至 12 月 27 日闭馆，12 月 28 日起恢复正常办公。请通过官方渠道预约办理。</p>' }, at: '2026-11-30T15:10' } }
  ]);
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
  function save() { write('phase1-articles-v6', records); }
  function snapshot(item) {
    var data = Object.assign({}, item);
    ['id', 'state', 'review', 'scheduled', 'rejected', 'qualified', 'withdrawn'].forEach(function (key) { delete data[key]; });
    return data;
  }
  function label(a) { return a.review ? '审核中' : a.scheduled ? '定时中' : labels[a.state]; }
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
  function publish(item, data, review) {
    data = Object.assign(snapshot(item), data);
    if (review) {
      item.review = { data: data, at: format(new Date()) };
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
  window.Content = { audit: audit, records: records, label: label, snapshot: snapshot, create: create,
    time: time, originalTime: originalTime, tick: tick, save: save, needsReview: needsReview,
    publish: publish, decide: decide, offline: offline };
})();
