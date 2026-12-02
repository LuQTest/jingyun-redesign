(function () {
  'use strict';
  var C = Content;
  var $ = function (id) { return document.getElementById(id); };
  var esc = UI.esc;
  var query = new URLSearchParams(location.search);
  var page = document.body.dataset.pageKey;
  var columns = [
    ['签证服务', ['签证须知', '常见问题', '办理流程', '内部资料']],
    ['新闻动态', ['通知公告', '历史资讯']]
  ];
  var columnNames = columns.flatMap(function (group) { return [group[0]].concat(group[1]); });
  var tags = ['最新', '热门', '推荐'];
  var state = { draft: '草稿', unpublished: '未发布', published: '已发布' };
  function article(id) { return C.records.find(function (item) { return item.id === Number(id); }); }
  function button(label, action, tone) {
    return '<button class="text-link ' + (tone || '') + '" data-action="' + action + '">' + label + '</button>';
  }
  function rich(value) {
    var parsed = new DOMParser().parseFromString(value || '', 'text/html');
    var keep = new Set(['P', 'DIV', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'UL', 'OL', 'LI', 'H3', 'H4', 'BLOCKQUOTE']);
    function clean(node) {
      if (node.nodeType === Node.TEXT_NODE) return esc(node.textContent);
      if (node.nodeType !== Node.ELEMENT_NODE || /^(SCRIPT|STYLE)$/.test(node.tagName)) return '';
      var children = Array.from(node.childNodes).map(clean).join('');
      if (!keep.has(node.tagName)) return children;
      var name = node.tagName.toLowerCase();
      return name === 'br' ? '<br>' : '<' + name + '>' + children + '</' + name + '>';
    }
    return Array.from(parsed.body.childNodes).map(clean).join('');
  }
  function badge(item) {
    return '<span class="dot-status ' + (item.state === 'published' ? 'ok' : item.state === 'draft' ? 'muted' : 'info') +
      '">' + state[item.state] + '</span>' + (item.rejected ? ' <span class="mini-tag orange">审核未通过</span>' : '');
  }
  function date(value) { return (value || '—').replace('T', ' '); }
  function infoGrid(item, publication, extras) {
    var base = [
      item.id ? ['ID', String(item.id)] : null,
      ['所属栏目', item.col || '—'],
      ['发布状态', publication],
      ['发布时间', date(item.pub)],
      ['创建人', item.by || '超级管理员']
    ].filter(Boolean);
    var optional = [
      ['副标题', item.subtitle],
      ['推送栏目', (item.pushTo || []).join('、')],
      ['调用码', item.code],
      ['关键字', item.keywords],
      ['跳转链接', item.link],
      ['内容来源', item.source],
      ['图片', (item.image || []).join('、')],
      ['附件', (item.files || []).join('、')],
      ['概要', item.summary],
      ['标签', (item.tags || []).join('、')],
      ['置顶', item.top ? '是' : ''],
      ['是否有广告', item.ad],
      ['补充说明', item.extSingle],
      ['相关文章', (item.related || []).map(function (id) { return article(id)?.title; }).filter(Boolean).join('、')]
    ].concat(extras || []).filter(function (pair) { return pair && pair[1]; });
    return '<dl class="info-grid">' + base.concat(optional).map(function (pair) {
      return '<dt>' + pair[0] + '</dt><dd>' + esc(pair[1]) + '</dd>';
    }).join('') + '</dl>';
  }
  function articlePreview(item, bodyHtml, metaText) {
    var meta = metaText || ((item.by || '超级管理员') + (item.pub ? ' · 发布时间 ' + date(item.pub) : ''));
    return '<div class="article-preview"><h3>' + esc(item.title || '（未填写标题）') + '</h3>' +
      '<div class="meta">' + esc(meta) + '</div>' +
      (bodyHtml !== undefined ? (bodyHtml || '<p class="cell-muted">暂无正文内容</p>') : (rich(item.body) || '<p class="cell-muted">暂无正文内容</p>')) +
      '</div>';
  }
  function detail(item, publication, bodyHtml) {
    return '<div><div class="block-title">基本信息</div>' + infoGrid(item, publication) + '</div>' +
      '<div><div class="block-title">内容</div>' + articlePreview(item, bodyHtml) + '</div>';
  }
  function highlightHtml(html, words) {
    if (!html || !words || !words.length) return html;
    var parsed = new DOMParser().parseFromString(html, 'text/html');
    var tokens = Array.from(new Set(words.filter(Boolean))).sort(function (a, b) { return b.length - a.length; });
    if (!tokens.length) return html;
    var pattern = new RegExp('(' + tokens.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'gi');
    function walk(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (!pattern.test(node.textContent)) return;
        pattern.lastIndex = 0;
        var frag = document.createDocumentFragment();
        var last = 0, match;
        while ((match = pattern.exec(node.textContent)) !== null) {
          if (match.index > last) frag.appendChild(document.createTextNode(node.textContent.slice(last, match.index)));
          var mark = document.createElement('mark');
          mark.className = 'hit-warn';
          mark.textContent = match[0];
          frag.appendChild(mark);
          last = match.index + match[0].length;
        }
        if (last < node.textContent.length) frag.appendChild(document.createTextNode(node.textContent.slice(last)));
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'MARK') {
        Array.from(node.childNodes).forEach(walk);
      }
    }
    Array.from(parsed.body.childNodes).forEach(walk);
    return parsed.body.innerHTML;
  }
  function timeMatch(value) {
    var from = $('fFrom').value, to = $('fTo').value, day = (value || '').slice(0, 10);
    return (!from && !to) || (day && (!from || day >= from) && (!to || day <= to));
  }
  function filters(render, reset) {
    $('queryBtn').onclick = render;
    $('fKey').onkeydown = function (event) { if (event.key === 'Enter') render(); };
    $('fFrom').onchange = $('fTo').onchange = render;
    $('resetBtn').onclick = function () { $('fKey').value = $('fFrom').value = $('fTo').value = ''; if (reset) reset(); render(); };
  }
  function listPage() {
    var currentCol = '', collapsed = new Set();
    var list = [], paged = { page: 1, size: 20 };
    var lookup = function (id) { return list.find(function (entry) { return entry.id === Number(id); }); };
    function entries() {
      return C.records.filter(function (item) { return !item.review; }).flatMap(function (item) {
        var shared = (item.pushTo || []).map(function (col) {
          return Object.assign({}, item, { id: item.id * 100 + columnNames.indexOf(col) + 1, orig: item.id, col: col,
            source: item.col, sort: item.pushSort?.[col] ?? item.sort, state: item.hiddenPush?.includes(col) ? 'unpublished' : item.state });
        });
        return [item].concat(shared);
      });
    }
    function drawColumns() {
      var key = $('colKey').value.trim();
      var row = function (name, child, expandable) {
        return '<div class="col-node' + (child ? ' l2' : '') + (name === currentCol ? ' active' : '') + '" data-col="' + name + '" tabindex="0">' +
          (expandable ? '<button class="fold" data-fold="' + name + '" aria-label="展开或折叠">' + (collapsed.has(name) ? '+' : '−') + '</button>' : '') +
          (name || '全部栏目') + '</div>';
      };
      $('colTree').innerHTML = row('') + columns.map(function (group) {
        var parentMatch = !key || group[0].includes(key);
        var children = parentMatch ? group[1] : group[1].filter(function (name) { return name.includes(key); });
        if (!parentMatch && !children.length) return '';
        return row(group[0], false, true) + (collapsed.has(group[0]) && !key ? '' : children.map(function (name) { return row(name, true); }).join(''));
      }).join('');
    }
    function render() {
      var key = $('fKey').value.trim();
      var selected = $('fStatus').value;
      var id = query.get('key');
      list = entries().filter(function (item) {
        var group = columns.find(function (row) { return row[0] === currentCol; });
        return (!currentCol || item.col === currentCol || group?.[1].includes(item.col)) && (!selected || item.state === selected) &&
          (!id || String(item.id) === id) && timeMatch(item.pub) &&
          (!key || [item.title, item.subtitle, item.keywords].some(function (value) { return (value || '').includes(key); }));
      }).sort(function (a, b) { return (b.sort || 0) - (a.sort || 0); });
      $('rows').innerHTML = UI.paging($('pager'), list, paged, render).map(function (item) {
        var tags = (item.top ? '<span class="mini-tag purple">置顶</span> ' : '') +
          (item.tags || []).map(function (tag) { return '<span class="mini-tag">' + esc(tag) + '</span> '; }).join('') +
          (item.rejected ? '<span class="mini-tag orange">审核未通过</span> ' : '') +
          (item.orig ? '<span class="mini-tag blue">推送自「' + esc(item.source) + '」</span> ' : '') +
          (item.scheduled && item.pub ? '<span class="mini-tag purple">定时 ' + esc(date(item.pub).slice(5)) + ' 上线</span>' : '');
        return '<tr data-id="' + item.id + '"><td><input class="row-check" type="checkbox" aria-label="选择文章"></td><td class="title-td"><div class="title-cell"><strong>' +
          (item.orig ? '<span class="push-icon">🔗</span>' : '') + esc(item.title) + '</strong>' + (tags ? '<div class="sub">' + tags + '</div>' : '') + '</div></td><td>' +
          esc(item.col) + '</td><td><input class="sort-input" type="number" aria-label="排序" value="' + Number(item.sort || 0) + '"></td><td class="cell-muted">' +
          esc(item.code || '—') + '</td><td><span class="dot-status ' + (item.state === 'published' ? 'ok' : item.state === 'draft' ? 'muted' : 'info') + '">' + state[item.state] + '</span></td><td>' +
          (item.pv ? Number(item.pv).toLocaleString() : '—') + '</td><td>' + esc(item.by || '超级管理员') + '</td><td class="cell-muted">' +
          esc(date(item.pub)) + '</td><td><div class="table-actions">' + button('查看', 'view') +
          (item.orig ? '<span class="text-link off" title="推送记录请编辑原文章">编辑</span>' : '<a class="text-link" href="' + phaseLink('文章系统-新增编辑.html?id=' + item.id) + '">编辑</a>') +
          button('更多', 'more', 'more-link') + button('删除', 'delete', 'danger') + '</div></td></tr>';
      }).join('') || '<tr class="empty-row"><td colspan="10">没有符合条件的文章</td></tr>';
      UI.syncBatch('rows');
      drawColumns();
    }
    function remove(item) {
      if (!item.orig) C.records.splice(C.records.indexOf(item), 1);
      else {
        var owner = article(item.orig);
        if (!owner) return;
        owner.pushTo = owner.pushTo.filter(function (col) { return col !== item.col; });
        if (owner.hiddenPush) owner.hiddenPush = owner.hiddenPush.filter(function (col) { return col !== item.col; });
        if (owner.pushSort) delete owner.pushSort[item.col];
      }
    }
    function publishRows(items) {
      var success = 0, skipped = [];
      if (items.length === 1) {
        var single = items[0];
        if (single.orig || single.scheduled || single.review || single.state === 'published') {
          return UI.toast('当前记录不可发布', 'warning');
        }
        var singleData = C.snapshot(single), singleHits = C.detect(singleData, !!single.linkOnly);
        if (singleHits.length) {
          C.log(single, singleHits, '已阻断');
          var totalHits = singleHits.reduce(function (total, hit) { return total + hit.contexts.length; }, 0);
          var blockCount = singleHits.filter(function (hit) { return hit.strategy === 'block'; }).length;
          var warnCount = singleHits.length - blockCount;
          var detailText = [blockCount ? '阻断提交 ' + blockCount + ' 项' : '', warnCount ? '提示确认 ' + warnCount + ' 项' : ''].filter(Boolean).join('、');
          return UI.confirm('敏感词检测未通过',
            '「' + esc(single.title) + '」命中 <b>' + totalHits + '</b> 处敏感词（' + detailText + '），需在编辑页处理后再' + (C.needsReview(single) ? '提交审核' : '发布') + '。',
            function () { location.href = phaseLink('文章系统-新增编辑.html?id=' + single.id); },
            { ok: '去编辑页处理' });
        }
        var needAudit = C.needsReview(single);
        C.publish(single, singleData, [], needAudit);
        render();
        return UI.toast(needAudit ? '敏感词检测通过，已提交审核' : (single.scheduled ? '敏感词检测通过，已设为定时发布' : '敏感词检测通过，已发布'));
      }
      items.forEach(function (item) {
        if (item.orig || item.scheduled || item.review || item.state === 'published') {
          skipped.push(esc(item.title) + ' · 当前记录不可发布');
          return;
        }
        var data = C.snapshot(item), hits = C.detect(data, !!item.linkOnly);
        if (hits.length) {
          C.log(item, hits, '已阻断');
          var n = hits.reduce(function (total, hit) { return total + hit.contexts.length; }, 0);
          skipped.push(esc(item.title) + ' · 命中 ' + n + ' 处敏感词，请去编辑页处理');
          return;
        }
        C.publish(item, data, [], C.needsReview(item));
        success++;
      });
      render();
      if (skipped.length) return UI.confirm('发布结果', '成功 ' + success + ' 篇，跳过 ' + skipped.length + ' 篇。<br>' + skipped.join('<br>'), function () {}, { ok: '知道了', alert: true });
      UI.toast('已处理 ' + success + ' 篇');
    }
    function copy(text) {
      if (!text) return UI.toast('暂无调用码', 'warning');
      if (navigator.clipboard) return navigator.clipboard.writeText(String(text)).then(function () { UI.toast('已复制'); },
        function () { UI.toast('请手动复制：' + text, 'warning'); });
      UI.toast('请手动复制：' + text, 'warning');
    }
    $('colKey').oninput = drawColumns;
    function selectColumn(event) {
      var fold = event.target.closest('[data-fold]');
      var node = event.target.closest('[data-col]');
      if (!node) return;
      if (fold) {
        var name = fold.dataset.fold;
        if (collapsed.has(name)) collapsed.delete(name);
        else collapsed.add(name);
      } else { currentCol = node.dataset.col; render(); }
      drawColumns();
    }
    $('colTree').onclick = selectColumn;
    $('colTree').onkeydown = function (event) { if (event.key === 'Enter' && event.target.matches('[data-col]')) selectColumn(event); };
    $('rows').onclick = function (event) {
      var target = event.target.closest('[data-action]');
      if (!target) return;
      var item = lookup(target.closest('tr').dataset.id);
      function run(action) {
        if (action === 'view') {
          $('vTitle').textContent = item.title;
          $('vBody').innerHTML = detail(item, state[item.state]);
          return UI.open('viewDrawer');
        }
        if (action === 'publish') return publishRows([item]);
        if (action === 'offline') return UI.confirm('下线', '下线后前台不可访问。', function () {
          if (item.orig) {
            var owner = article(item.orig);
            owner.hiddenPush = (owner.hiddenPush || []).concat(item.col);
            C.save();
          } else C.offline(item);
          render();
        }, { danger: true, ok: '确认下线' });
        if (action === 'cancel') { item.scheduled = false; C.save(); render(); return UI.toast('已取消定时'); }
        if (action === 'copy-id') return copy(item.id);
        if (action === 'copy-code') return copy(item.code);
        if (action === 'delete') return UI.confirm('删除', '确认删除「' + esc(item.title) + '」？', function () {
          remove(item); C.save(); render();
        }, { danger: true, ok: '确认删除' });
        var more = item.orig ? [] : item.scheduled ? [['cancel', '取消定时']] :
          item.state !== 'published' ? [['publish', C.needsReview(item) ? '提交审核' : '发布']] : [];
        if (item.state === 'published') more.push(['offline', '下线']);
        UI.menu(target, more.concat(more.length ? ['-'] : [], [['copy-id', '复制编号'], ['copy-code', '复制调用码']]), run);
      }
      run(target.dataset.action);
    };
    UI.batchMenu($('batchBtn'), 'rows', [['publish', '批量发布'], ['delete', '批量删除', 'danger']], function (action) {
      var items = UI.checked('rows').map(function (node) { return lookup(node.closest('tr').dataset.id); });
      if (action === 'publish') return publishRows(items);
      UI.confirm('批量删除', '确认删除 ' + items.length + ' 条记录？', function () {
        items.forEach(remove); C.save(); render();
      }, { danger: true, ok: '确认删除' });
    });
    $('sortBtn').onclick = function () {
      $('rows').querySelectorAll('.sort-input').forEach(function (input) {
        var row = lookup(input.closest('tr').dataset.id), value = Number(input.value);
        if (row.orig) {
          var owner = article(row.orig);
          owner.pushSort = Object.assign({}, owner.pushSort, { [row.col]: value });
        } else row.sort = value;
      });
      C.save(); render(); UI.toast('已保存排序');
    };
    $('fStatus').value = query.get('status') || '';
    $('fStatus').onchange = render;
    filters(render, function () {
      $('fStatus').value = $('colKey').value = currentCol = '';
      query.delete('key'); drawColumns();
    });
    C.tick(); render();
    setInterval(function () { if (C.tick()) render(); }, 1000);
  }
  function editPage() {
    var item = article(query.get('id'));
    var original = item || {};
    var published = original.state === 'published', unpublished = original.state === 'unpublished';
    var bindings = { fTitle: 'title', fSub: 'subtitle', fCode: 'code', fCol: 'col', fLink: 'link', fSource: 'source',
      fSummary: 'summary', fPub: 'pub', fExt: 'extSingle' };
    var matchFields = { title: 'fTitle', subtitle: 'fSub', keywords: 'kwBox', summary: 'fSummary', body: 'fContent', extSingle: 'fExt' };
    var push = new Set(original.pushTo || []), chosenTags = new Set(original.tags || []);
    var keyword = (original.keywords || '').split('、').filter(Boolean);
    var media = { image: Array.from(original.image || []), files: Array.from(original.files || []) };
    var related = Array.from(original.related || []), top = !!original.top, hits = [], signature = '';
    var status = $('checkSummary');
    function statusChanged() { status.innerHTML = '<span class="status-pill muted">内容已修改，请重新检测</span>'; }
    function choices(target, names, selected, onChange) {
      target.innerHTML = names.map(function (name, index) {
        return '<button class="chip ' + (selected.has(name) ? 'active' : '') + '" data-index="' + index +
          '" aria-pressed="' + selected.has(name) + '">' + esc(name) + '</button>';
      }).join('');
      target.onclick = function (event) {
        var button = event.target.closest('[data-index]');
        if (!button) return;
        var value = names[Number(button.dataset.index)];
        if (selected.has(value)) selected.delete(value);
        else selected.add(value);
        choices(target, names, selected, onChange);
        if (onChange) onChange();
      };
    }
    // 可选栏目（不含无授权的），带上级路径
    var columnOptions = columns.flatMap(function (group) {
      return [[group[0], group[0]]].concat(group[1].map(function (name) { return [name, group[0] + ' / ' + name]; }));
    }).filter(function (option) { return option[0] !== '内部资料'; });
    function refreshPush() {
      UI.searchSelect($('fCol'), '请选择栏目', columnOptions);
      push.delete($('fCol').value);
      $('fPush').innerHTML = columnOptions.filter(function (option) { return push.has(option[0]); }).map(function (option) {
        return '<button type="button" class="mini-tag purple" data-push="' + esc(option[0]) + '" aria-label="移除推送栏目 ' + esc(option[0]) + '">' + esc(option[1]) + ' ×</button>';
      }).join('');
    }
    $('fPush').onclick = function (event) {
      var chip = event.target.closest('[data-push]');
      if (chip) { push.delete(chip.dataset.push); refreshPush(); }
    };
    $('pushBtn').onclick = function () {
      picker('选择推送栏目', columnOptions.filter(function (option) { return option[0] !== $('fCol').value; }).map(function (option) {
        return { label: option[1], value: option[0] };
      }), Array.from(push), function (picked) { push = new Set(picked); refreshPush(); });
    };
    function keywordChips() {
      $('kwBox').querySelectorAll('button').forEach(function (node) { node.remove(); });
      keyword.forEach(function (word, index) {
        var chip = document.createElement('button');
        chip.className = 'mini-tag purple';
        chip.textContent = word + ' ×';
        chip.setAttribute('aria-label', '移除关键字 ' + word);
        chip.onclick = function () { keyword.splice(index, 1); keywordChips(); statusChanged(); };
        $('kwBox').insertBefore(chip, $('kwInput'));
      });
    }
    function addKeyword() {
      var value = $('kwInput').value.trim();
      if (value && !keyword.includes(value)) keyword.push(value);
      if (value) statusChanged();
      $('kwInput').value = '';
      keywordChips();
    }
    $('kwInput').onkeydown = function (event) { if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); addKeyword(); } };
    var siteKeywords = new Set(['签证', '材料', '伦敦', '预约', '护照'].concat(JSON.parse(sessionStorage.getItem('phase1-keywords') || '[]')));
    $('keywordList').innerHTML = Array.from(siteKeywords).map(function (word) { return '<option value="' + esc(word) + '"></option>'; }).join('');
    function picker(title, options, selected, apply, single) {
      $('pickerTitle').textContent = title;
      $('pickerKey').value = '';
      var selectedKeys = new Set(selected);
      function render() {
        var key = $('pickerKey').value.trim();
        $('pickerRows').innerHTML = options.filter(function (option) { return option.label.includes(key); }).map(function (option) {
          return '<label><input type="' + (single ? 'radio' : 'checkbox') + '" name="pick-item" value="' +
            esc(option.value) + '"' + (selectedKeys.has(option.value) ? ' checked' : '') + '> ' + esc(option.label) + '</label>';
        }).join('') || '<p>没有匹配的记录</p>';
      }
      $('pickerRows').onchange = function (event) {
        if (single) selectedKeys.clear();
        if (event.target.checked) selectedKeys.add(event.target.value);
        else selectedKeys.delete(event.target.value);
      };
      $('pickerKey').oninput = render;
      $('pickerOk').onclick = function () { apply(Array.from(selectedKeys)); UI.close('pickerModal'); };
      render();
      UI.open('pickerModal');
    }
    function resources(key, id, accept, examples, single) {
      var slot = $(id);
      slot.innerHTML = '<button class="btn ghost small" data-upload>上传</button><button class="btn ghost small" data-library>资源库</button>' +
        '<input type="file" accept="' + accept + '"' + (single ? '' : ' multiple') + ' hidden>' +
        media[key].map(function (name, index) {
          return '<button class="mini-tag purple" title="移除" data-remove="' + index + '">' + esc(name) + ' ×</button>';
        }).join('');
      var input = slot.querySelector('input');
      var refresh = function () { resources(key, id, accept, examples, single); };
      input.onchange = function () {
        var picked = Array.from(input.files).map(function (file) { return file.name; });
        media[key] = single ? picked.slice(0, 1) : Array.from(new Set(media[key].concat(picked)));
        refresh();
      };
      slot.querySelector('[data-upload]').onclick = function () { input.click(); };
      slot.querySelector('[data-library]').onclick = function () {
        var options = examples.map(function (name) { return { label: name, value: name }; });
        picker('选择' + (single ? '图片' : '附件'), options, media[key], function (picked) { media[key] = picked; refresh(); }, single);
      };
      slot.querySelectorAll('[data-remove]').forEach(function (button) {
        button.onclick = function () { media[key].splice(Number(button.dataset.remove), 1); refresh(); };
      });
    }
    Object.keys(bindings).forEach(function (id) { $(id).value = original[bindings[id]] || ''; });
    if (original.ad) document.querySelector('input[name=ad][value="' + original.ad + '"]').checked = true;
    $('fContent').innerHTML = rich(original.body);
    function updateWordCount() { $('wordCount').textContent = $('fContent').textContent.replace(/\s/g, '').length + ' 字'; }
    $('fContent').addEventListener('input', function () { updateWordCount(); statusChanged(); });
    updateWordCount();
    $('fCol').onchange = refreshPush;
    refreshPush(); keywordChips();
    choices($('fTags'), tags, chosenTags);
    resources('image', 'imgSlot', 'image/*', ['签证中心办公大厅.jpg', '伦敦签证中心入口.png'], true);
    resources('files', 'fileSlot', '.pdf,.doc,.docx,.xls,.xlsx,.zip', ['签证材料清单.pdf', '签证预约办理说明.docx'], false);
    function drawRelated() {
      $('relatedText').textContent = related.map(function (id) { return article(id)?.title; }).filter(Boolean).join('、');
    }
    drawRelated();
    $('fRelated').onclick = function () {
      var options = C.records.filter(function (row) { return !row.review && row !== item; }).map(function (row) {
        return { label: row.title, value: String(row.id) };
      });
      picker('设置相关文章', options, related.map(String), function (selected) { related = selected.map(Number); drawRelated(); });
    };
    function drawTop() { $('fTop').classList.toggle('on', top); $('fTop').setAttribute('aria-checked', String(top)); }
    drawTop();
    $('fTop').onclick = function () { top = !top; drawTop(); };
    document.querySelectorAll('[data-format]').forEach(function (button) {
      button.onmousedown = function (event) { event.preventDefault(); };
      button.onclick = function () { $('fContent').focus(); document.execCommand(button.dataset.format, false); statusChanged(); };
    });
    $('pageTitle').textContent = item ? '编辑文章' : '新增文章';
    $('statePill').outerHTML = '<span id="statePill">' + (item ? badge(item) : '<span class="dot-status muted">草稿</span>') + '</span>';
    $('saveBtn').hidden = published || unpublished;
    $('saveUnpublished').hidden = !unpublished;
    // 发布方式：立即发布的时间选填且不能晚于当前，定时发布的时间必填且须晚于当前；已发布的不选
    function timed() { return !published && document.querySelector('[name=way]:checked').value === 'timed'; }
    function future(value) { return C.time(value) > Date.now(); }
    function syncWay() {
      $('pubStar').hidden = !timed() && !published;
      $('pubHint').textContent = 'UTC+8' + (timed() || published ? '' : '，留空取实际上线时间');
      $('submitBtn').textContent = C.audit ? '提交审核' : timed() ? '定时发布' : '发布';
    }
    $('wayRow').hidden = published;
    if (!published && future(original.pub)) document.querySelector('[name=way][value=timed]').checked = true;
    document.querySelectorAll('[name=way]').forEach(function (radio) {
      // 换方式时清掉不适用的时间
      radio.onchange = function () { if ($('fPub').value && future($('fPub').value) !== timed()) $('fPub').value = ''; syncWay(); };
    });
    syncWay();
    if (published && C.audit) $('stateBar').innerHTML = '<div class="alert-bar info">审核期间前台显示原内容；如被驳回，本次修改不保留</div>';
    if (original.review) {
      $('stateBar').innerHTML = '<div class="alert-bar info">正在审核</div>';
      document.querySelectorAll('.h-form input, .h-form select, .h-form textarea, .h-form button, .edit-foot button').forEach(function (node) { node.disabled = true; });
      $('fContent').contentEditable = 'false';
      return;
    }
    Object.keys(matchFields).forEach(function (key) {
      var field = $(matchFields[key]);
      if (field.matches('input, textarea')) field.addEventListener('input', statusChanged);
    });
    function values() {
      var data = Object.fromEntries(Object.keys(bindings).map(function (id) { return [bindings[id], $(id).value.trim()]; }));
      return Object.assign(data, {
        body: rich($('fContent').innerHTML), keywords: keyword.concat($('kwInput').value.trim() || []).join('、'),
        image: media.image.slice(), files: media.files.slice(), pushTo: Array.from(push), tags: Array.from(chosenTags),
        ad: document.querySelector('[name=ad]:checked')?.value || '', related: related.slice(), top: top
      });
    }
    function validate(data, draft) {
      if (!data.title || !data.col) { UI.toast('请填写标题和栏目', 'warning'); return false; }
      if (published && !data.pub) { UI.toast('已发布内容的发布时间不能清空', 'warning'); return false; }
      if (published && data.pub !== original.pub && C.time(data.pub) > Date.now()) { UI.toast('请先下线', 'warning'); return false; }
      if (!published && !timed() && future(data.pub)) { UI.toast('发布时间晚于当前，请选择定时发布', 'warning'); return false; }
      if (timed() && (data.pub ? !future(data.pub) : !draft)) { UI.toast(data.pub ? '定时时间须晚于当前' : '请填写定时时间', 'warning'); return false; }
      return true;
    }
    function hitSnippet(hit) {
      var markClass = hit.strategy === 'block' ? 'hit-block' : 'hit-warn';
      return hit.contexts.map(function (part) {
        return '<div>' + (part[0].length >= 15 ? '…' : '') + esc(part[0]) +
          '<mark class="' + markClass + '">' + esc(part[1]) + '</mark>' +
          esc(part[2]) + (part[2].length >= 15 ? '…' : '') + '</div>';
      }).join('');
    }
    function hitCardHtml(hit, index, forModal) {
      var isBlock = hit.strategy === 'block';
      return '<div class="hit-item ' + hit.strategy + '">' +
        '<div class="hit-head">' +
          '<span class="hit-word">' + esc(hit.word) + (hit.contexts.length > 1 ? ' ×' + hit.contexts.length : '') + '</span>' +
          '<span class="mini-tag ' + (isBlock ? 'red">阻断提交' : 'orange">提示确认') + '</span>' +
          (forModal ? '<span class="mini-tag">' + esc(C.fields[hit.field]) + '</span>' : '') +
          '<span class="cell-muted">' + esc(hit.cat || '其他') + '</span>' +
        '</div>' +
        '<div class="hit-snippet">' + hitSnippet(hit) + '</div>' +
        (!forModal && !isBlock ? '<textarea id="reason-' + index + '" class="form-textarea" rows="2" placeholder="请说明保留该词的原因，供审核员复核（必填）">' + esc(hit.reason || '') + '</textarea>' : '') +
      '</div>';
    }
    function scan(data) {
      var prior = new Map(hits.map(function (hit) { return [hit.field + hit.word, hit.reason]; }));
      hits = C.detect(data, !!original.linkOnly);
      signature = JSON.stringify(data);
      var panels = document.querySelectorAll('.field-hits');
      panels.forEach(function (panel) { panel.textContent = ''; });
      hits.forEach(function (hit, index) {
        var panel = document.querySelector('[data-for="' + matchFields[hit.field] + '"]');
        if (!panel) return;
        hit.reason = prior.get(hit.field + hit.word) || '';
        panel.insertAdjacentHTML('beforeend', hitCardHtml(hit, index, false));
        var reason = panel.querySelector('#reason-' + index);
        if (reason) reason.oninput = function () { hit.reason = reason.value.trim(); reason.classList.remove('field-error'); };
      });
      var b = hits.filter(function (hit) { return hit.strategy === 'block'; }).length;
      var w = hits.length - b;
      var hasExt = hits.some(function (hit) { return hit.field === 'extSingle'; });
      status.innerHTML = hits.length
        ? (b ? '<span class="status-pill err">阻断提交 ' + b + '</span>' : '') +
          (w ? '<span class="status-pill warn">提示确认 ' + w + '</span>' : '') +
          (hasExt ? '<span class="mini-tag purple">含扩展属性</span>' : '')
        : '<span class="status-pill ok">敏感词未命中</span>';
      return hits;
    }
    function count(matches) { return matches.reduce(function (total, hit) { return total + hit.contexts.length; }, 0); }
    function persistKeywords() {
      addKeyword();
      keyword.forEach(function (word) { siteKeywords.add(word); });
      sessionStorage.setItem('phase1-keywords', JSON.stringify(Array.from(siteKeywords)));
    }
    function saveDraft() {
      var data = values();
      if (!validate(data, true)) return;
      var matches = count(scan(data));
      if (item) Object.assign(item, data, { qualified: false, scheduled: false });
      else item = C.create(data);
      persistKeywords();
      C.save();
      $('pageTitle').textContent = '编辑文章';
      $('statePill').innerHTML = badge(item);
      history.replaceState(null, '', phaseLink('文章系统-新增编辑.html?id=' + item.id));
      UI.toast(matches ? '已保存，命中 ' + matches + ' 处敏感词，提交前需处理' : '已保存', matches ? 'warning' : 'success');
    }
    $('saveBtn').onclick = $('saveUnpublished').onclick = saveDraft;
    $('checkBtn').onclick = function () { scan(values()); };
    $('previewBtn').onclick = function () {
      var data = values();
      $('pvTitle').textContent = data.title || '预览';
      $('pvBody').innerHTML = articlePreview(data);
      UI.open('previewModal');
    };
    $('submitBtn').onclick = function () {
      var data = values();
      if (!validate(data)) return;
      if (signature !== JSON.stringify(data)) scan(data);
      var blocks = hits.filter(function (hit) { return hit.strategy === 'block'; });
      if (blocks.length) {
        C.log(Object.assign({ id: item ? item.id : '' }, data), blocks, '已阻断');
        $('blockTitle').textContent = C.audit ? '无法提交审核' : '无法发布';
        $('blockText').textContent = '以下 ' + blocks.length + ' 项内容命中「阻断提交」类敏感词，请修改消除后再提交：';
        $('blockList').innerHTML = blocks.map(function (hit, index) { return hitCardHtml(hit, index, true); }).join('');
        return UI.open('blockModal');
      }
      var missing = hits.findIndex(function (hit) { return !hit.reason; });
      if (missing !== -1) {
        var target = $('reason-' + missing);
        if (target) {
          var pane = target.closest('[data-pane]').dataset.pane.split(':')[1];
          document.querySelector('[data-tab="' + pane + '"]').click();
          target.classList.add('field-error');
          target.focus();
        }
        return UI.toast('请填写全部敏感词保留说明', 'warning');
      }
      function submit() {
        persistKeywords();
        if (!item) item = C.create(data);
        if (!C.audit || item.state !== 'published') item.qualified = false;
        C.publish(item, data, hits, C.audit);
        if (hits.length) C.log(Object.assign({}, item, data), hits, '提示放行');
        location.href = phaseLink('文章系统-列表.html');
      }
      if (published && C.audit) UI.confirm('提交审核', '审核期间前台显示原内容；如被驳回，本次修改不保留', submit, { ok: '提交审核' });
      else submit();
    };
  }

  function reviewPage() {
    var active;
    function render() {
      var colFilter = $('fCol') ? $('fCol').value : '';
      var items = C.records.filter(function (item) {
        return item.review &&
          (!colFilter || (item.review.data.col || item.col) === colFilter) &&
          (item.review.data.title || item.title).includes($('fKey').value.trim()) &&
          timeMatch(item.review.at || item.review.data.pub || item.pub);
      });
      $('todoRows').innerHTML = items.map(function (item) {
        var data = item.review.data;
        var hitLen = (item.review.hits || []).length;
        var kindTag = item.state === 'published'
          ? '<span class="mini-tag orange">已发布修改</span>'
          : '<span class="mini-tag purple">新稿</span>';
        return '<tr data-id="' + item.id + '"><td><input class="row-check" type="checkbox" aria-label="选择审核记录"></td><td><div class="title-cell"><strong>' +
          esc(data.title || item.title) + '</strong><div class="sub">ID ' + item.id + ' ' + kindTag + '</div></div></td><td>' + esc(data.col || item.col) + '</td><td>' + esc(data.by || item.by || '超级管理员') +
          '</td><td class="cell-muted">' + esc(date(data.pub)) + '</td><td class="cell-muted">' + esc(date(item.review.at || '2026-11-30T14:30')) +
          '</td><td>' + (hitLen ? '<span class="status-pill warn">提示确认 ' + hitLen + '</span>' : '<span class="cell-muted">未命中</span>') +
          '</td><td><div class="table-actions"><button class="text-link" data-id="' + item.id + '">审核</button></div></td></tr>';
      }).join('') || '<tr class="empty-row"><td colspan="8"><div class="empty-state"><strong>没有待审核内容</strong></div></td></tr>';
      UI.pager($('pager'), items.length);
      UI.syncBatch('todoRows');
    }
    $('todoRows').onclick = function (event) {
      var button = event.target.closest('button[data-id]');
      if (!button) return;
      active = article(button.dataset.id);
      var data = Object.assign({}, active, active.review.data);
      var reviewHits = active.review.hits || [];
      var isEdit = active.state === 'published';
      var isScheduled = data.pub && C.time(data.pub) > Date.now();
      $('dTitle').textContent = data.title;
      $('dTags').innerHTML = (isEdit ? '<span class="mini-tag orange">已发布修改</span>' : '<span class="mini-tag purple">新稿</span>') +
        (isScheduled ? ' <span class="mini-tag purple">定时上线 ' + esc(date(data.pub)) + '</span>' : '') +
        (reviewHits.length ? ' <span class="status-pill warn">提示确认 ' + reviewHits.length + '</span>' : '');
      var bodyWords = reviewHits.filter(function (hit) { return !hit.field || hit.field === 'body'; }).map(function (hit) { return hit.word; });
      var bodyHtml = highlightHtml(rich(data.body), bodyWords);
      var html = '';
      if (reviewHits.length) {
        html += '<section class="review-section" id="review-matches"><div class="block-title">敏感词命中 <span class="status-pill warn">提示确认 ' + reviewHits.length + '</span></div><div class="hit-list">' +
          reviewHits.map(function (hit) {
            return '<div class="hit-item warn"><div class="hit-head"><span class="hit-word">' + esc(hit.word) + '</span>' +
              '<span class="mini-tag orange">提示确认</span><span class="mini-tag">' + esc(C.fields[hit.field] || hit.field || '详细内容') + '</span></div>' +
              '<div class="hit-note"><span class="cell-muted">保留说明：</span>' + esc(hit.reason || '—') + '</div></div>';
          }).join('') + '</div></section>';
      } else {
        html += '<section class="review-section" id="review-matches"><div class="block-title">敏感词命中 <span class="status-pill ok">未命中</span></div></section>';
      }
      html += '<div><div class="block-title">基本信息</div>' +
        infoGrid(data, isScheduled ? '定时待上线（审核通过后生效）' : '审核中', [['提交时间', date(active.review.at || '2026-11-30T14:30')]]) +
        '</div>';
      html += '<div><div class="block-title">内容</div>' +
        articlePreview(data, bodyHtml, (data.by || '超级管理员') + ' · 提交于 ' + date(active.review.at || '2026-11-30T14:30')) +
        '</div>';
      if (isEdit) {
        html += '<details class="review-old"><summary>前台当前版本</summary><div class="review-old-body">' +
          articlePreview(active) + '</div></details>';
      }
      $('dBody').innerHTML = html;
      UI.open('auditDrawer');
    };
    function decide(items, yes) {
      items.forEach(function (item) { C.decide(item, yes); });
      UI.close('auditDrawer'); render();
      UI.toast(yes ? '审核已通过' : '已驳回');
      active = null;
    }
    $('passBtn').onclick = function () { if (active) decide([active], true); };
    $('rejectBtn').onclick = function () { if (active) decide([active], false); };
    UI.batchMenu($('batchBtn'), 'todoRows', [['pass', '批量通过'], ['reject', '批量驳回', 'danger']], function (action) {
      var items = UI.checked('todoRows').map(function (node) { return article(node.closest('tr').dataset.id); });
      var yes = action === 'pass';
      var word = yes ? '通过' : '驳回';
      var hitRows = items.filter(function (item) { return item.review && item.review.hits && item.review.hits.length; }).length;
      var extra = yes && hitRows ? '<div class="alert-bar warn" style="margin-top:10px;"><span>其中 <b>' + hitRows + '</b> 条命中提示确认类敏感词，建议逐条查看保留说明后再通过。</span></div>' : '';
      UI.confirm('批量' + word, '确认' + word + ' ' + items.length + ' 条审核记录？' + extra, function () {
        decide(items, yes);
      }, { danger: !yes, ok: '确认' + word });
    });
    if ($('fCol')) $('fCol').onchange = render;
    filters(render, function () { if ($('fCol')) $('fCol').value = ''; }); render();
  }
  if (page === 'articles') listPage();
  if (page === 'article-edit') editPage();
  if (page === 'review') reviewPage();
})();
