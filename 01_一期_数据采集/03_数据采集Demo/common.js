(function () {
  var toastEl;
  // action 为 [文案, 回调]，显示在提示条末尾
  function toast(msg, type, action) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      document.body.appendChild(toastEl);
    }
    toastEl.className = 'toast ' + (type || 'success');
    toastEl.textContent = msg;
    if (action) {
      var a = document.createElement('span');
      a.className = 'toast-action'; a.textContent = action[0];
      a.onclick = function () { toastEl.classList.remove('show'); action[1](); };
      toastEl.appendChild(a);
    }
    requestAnimationFrame(function () { toastEl.classList.add('show'); });
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, action ? 6000 : type === 'warning' || type === 'error' ? 3500 : 2200);
  }
  function open(id) { var el = document.getElementById(id); if (el) el.classList.add('show'); }
  // 弹窗、抽屉由用户关闭时，有未保存的修改先确认；el._dirty 返回是否有修改
  function leave(el, go) {
    go = go || function () { el.classList.remove('show'); };
    if (el._dirty && el._dirty()) return confirm('放弃修改', '修改不会保存。', go, { danger: true, ok: '放弃' });
    go();
  }
  function close(id) { var el = document.getElementById(id); if (el) el.classList.remove('show'); }
  function checked(tbodyId) {
    return Array.prototype.slice.call(document.querySelectorAll('#' + tbodyId + ' input.row-check:checked'));
  }
  // 支持跨页勾选的列表，已选编号存在 tbody._sel（Set）
  function checkedCount(tbodyId) {
    var sel = document.getElementById(tbodyId)._sel;
    return sel ? sel.size : checked(tbodyId).length;
  }
  function syncBatch(tbodyId) {
    var bar = document.querySelector('[data-batch-bar="' + tbodyId + '"]');
    var n = checkedCount(tbodyId);
    if (bar) {
      if (!bar.querySelector('.batch-clear')) {
        var a = document.createElement('span');
        a.className = 'text-link batch-clear'; a.textContent = '清空选择';
        a.onclick = function () {
          document.querySelectorAll('#' + tbodyId + ' input.row-check').forEach(function (c) { c.checked = false; });
          syncBatch(tbodyId);
        };
        bar.appendChild(a);
      }
      bar.classList.toggle('hidden', n === 0);
      var c = bar.querySelector('.batch-count');
      if (c) c.textContent = n;
    }
    var bb = document.querySelector('[data-batch-btn="' + tbodyId + '"]');
    if (bb) bb.textContent = '批量操作' + (n ? '（' + n + '）' : '') + ' ▾';
    var all = document.querySelector('[data-select-all="' + tbodyId + '"]');
    var total = document.querySelectorAll('#' + tbodyId + ' input.row-check').length;
    if (all) all.checked = total > 0 && checked(tbodyId).length === total;
  }
  // 通用二次确认：opt.danger 为红色按钮，opt.ok 为按钮文案，opt.alert 只留一个按钮
  var cfm, cfmFn;
  function confirm(title, html, fn, opt) {
    opt = opt || {};
    if (!cfm) {
      cfm = document.createElement('div');
      cfm.className = 'modal-mask';
      cfm.innerHTML = '<div class="modal-panel small"><div class="modal-head"><div class="modal-title"></div><span class="close-x" data-close>×</span></div>' +
        '<div class="modal-body"></div><div class="modal-foot"><div class="btn ghost cancel" data-close>取消</div><div class="btn ok"></div></div></div>';
      document.body.appendChild(cfm);
      cfm.querySelector('.ok').onclick = function () {
        if (cfmFn(cfm.querySelector('.modal-body')) === false) return;
        cfm.classList.remove('show');
      };
    }
    cfm.querySelector('.modal-title').textContent = title;
    cfm.querySelector('.modal-body').innerHTML = '<div class="modal-confirm-text">' + html + '</div>';
    cfm.querySelector('.cancel').style.display = opt.alert ? 'none' : '';
    var ok = cfm.querySelector('.ok');
    ok.className = 'btn ok ' + (opt.danger ? 'danger' : 'primary');
    ok.textContent = opt.ok || '确认';
    cfmFn = fn;
    cfm.classList.add('show');
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  // 下拉菜单：items 为 [key, 文案, 'danger'?]，'-' 为分隔线
  var menuEl, menuFn, menuAnchor;
  function menu(anchor, items, fn) {
    if (!menuEl) {
      menuEl = document.createElement('div');
      menuEl.className = 'pop-menu';
      document.body.appendChild(menuEl);
      menuEl.addEventListener('click', function (e) {
        var it = e.target.closest('[data-k]'); if (!it) return;
        menuEl.classList.remove('show'); menuFn(it.getAttribute('data-k'));
      });
      window.addEventListener('scroll', function () { menuEl.classList.remove('show'); }, true);
    }
    var b = anchor.getBoundingClientRect();
    menuEl.innerHTML = items.length ? items.map(function (it) {
      return it === '-' ? '<div class="sep"></div>' : '<div data-k="' + it[0] + '"' + (it[2] ? ' class="' + it[2] + '"' : '') + '>' + it[1] + '</div>';
    }).join('') : '<div class="empty">暂无可用操作</div>';
    menuEl.style.left = Math.min(b.left, innerWidth - 150) + 'px'; menuEl.style.top = (b.bottom + 4) + 'px';
    menuEl.classList.add('show'); menuFn = fn; menuAnchor = anchor;
  }
  function closeMenu() { if (menuEl) menuEl.classList.remove('show'); }

  // 「批量操作 ▾」：未勾选时提示；勾选后按钮显示数量，菜单末尾可清空选择
  function batchMenu(btn, tbodyId, items, fn) {
    btn.setAttribute('data-batch-btn', tbodyId);
    btn.onclick = function () {
      var n = checkedCount(tbodyId);
      if (!n) return toast('请先勾选需要操作的数据', 'warning');
      menu(btn, (typeof items === 'function' ? items() : items).concat(['-', ['__clear', '清空选择']]), function (k) {
        if (k === '__clear') {
          var sel = document.getElementById(tbodyId)._sel; if (sel) sel.clear();
          document.querySelectorAll('#' + tbodyId + ' input.row-check').forEach(function (c) { c.checked = false; });
          syncBatch(tbodyId); return document.dispatchEvent(new CustomEvent('batchclear'));
        }
        fn(k);
      });
    };
    syncBatch(tbodyId);
  }

  // 可搜索的筛选下拉：el 为 button，opts 为 [值, 文案, 数量]；选中值在 el.value，选择后触发 el.onchange
  var pickEl, pickFor;
  function closePick() { if (pickEl) pickEl.classList.remove('show'); }
  function searchSelect(el, all, opts) {
    var cur = opts.find(function (o) { return String(o[0]) === el.value; });
    if (!cur) el.value = '';
    el.textContent = el.title = cur ? cur[1] : all;
    el._opts = [['', all]].concat(opts);
    el.onclick = function () {
      if (pickEl && pickFor === el && pickEl.classList.contains('show')) return closePick();
      if (!pickEl) {
        pickEl = document.createElement('div');
        pickEl.className = 'search-pop';
        pickEl.innerHTML = '<input class="form-input" placeholder="搜索" aria-label="搜索"><div class="search-list"></div>';
        document.body.appendChild(pickEl);
        var draw = function () {
          var k = pickEl.firstChild.value.trim().toLowerCase();
          var hits = pickFor._opts.filter(function (o) { return !k || (o[0] !== '' && o[1].toLowerCase().indexOf(k) > -1); });
          pickEl.lastChild.innerHTML = hits.map(function (o) {
            return '<button type="button" data-v="' + esc(o[0]) + '"' + (String(o[0]) === pickFor.value ? ' class="on"' : '') + '><span>' + esc(o[1]) + '</span><span class="cell-muted">' + (o[2] || '') + '</span></button>';
          }).join('') || '<div class="cell-muted">没有匹配项</div>';
        };
        pickEl._draw = draw;
        pickEl.firstChild.oninput = draw;
        pickEl.firstChild.onkeydown = function (e) {
          if (e.key !== 'Enter' || e.isComposing) return;
          var first = pickEl.querySelector('[data-v]'); if (first) first.click();
        };
        pickEl.lastChild.onclick = function (e) {
          var b = e.target.closest('[data-v]'); if (!b) return;
          pickFor.value = b.getAttribute('data-v'); closePick(); pickFor.focus(); pickFor.onchange();
        };
        document.addEventListener('mousedown', function (e) { if (!pickEl.contains(e.target) && !pickFor.contains(e.target)) closePick(); });
        window.addEventListener('scroll', function (e) { if (!pickEl.contains(e.target)) closePick(); }, true);
      }
      pickFor = el; pickEl.firstChild.value = ''; pickEl._draw();
      var r = el.getBoundingClientRect();
      pickEl.style.left = Math.max(8, Math.min(r.left, innerWidth - 328)) + 'px'; pickEl.style.top = (r.bottom + 4) + 'px';
      pickEl.classList.add('show'); pickEl.firstChild.focus();
    };
  }

  // 真实分页：p 为 { page, size }，返回当前页的数据；翻页后调用 go
  function paging(el, list, p, go) {
    var last = Math.max(1, Math.ceil(list.length / p.size));
    p.page = Math.min(Math.max(1, p.page), last);
    var btn = function (n, text, off) { return '<button class="page-btn' + (text === n && n === p.page ? ' active' : '') + '" data-p="' + n + '"' + (off ? ' disabled' : '') + '>' + text + '</button>'; };
    var nums = '', prev = 0;
    for (var n = 1; n <= last; n++) {
      if (n > 1 && n < last && Math.abs(n - p.page) > 1) continue;
      if (n - prev > 1) nums += '<button class="page-btn" disabled>…</button>';
      nums += btn(n, n); prev = n;
    }
    el.innerHTML = '<div class="pagination-info">共 ' + list.length.toLocaleString() + ' 条</div><div class="pagination-actions">' +
      btn(p.page - 1, '‹', p.page === 1) + nums + btn(p.page + 1, '›', p.page === last) +
      '<div class="pagination-size"><select aria-label="每页条数">' + [20, 50].map(function (s) { return '<option value="' + s + '"' + (s === p.size ? ' selected' : '') + '>' + s + ' 条/页</option>'; }).join('') + '</select></div>' +
      '<div class="page-jump">跳至 <input aria-label="页码"> 页</div></div>';
    el.onclick = function (e) { var b = e.target.closest('[data-p]'); if (b) { p.page = +b.getAttribute('data-p'); go(); } };
    el.querySelector('select').onchange = function () { p.size = +this.value; p.page = 1; go(); };
    el.querySelector('input').onkeydown = function (e) { if (e.key === 'Enter' && +this.value) { p.page = Math.floor(+this.value); go(); } };
    return list.slice((p.page - 1) * p.size, p.page * p.size);
  }
  // 分页栏：Demo 只渲染第 1 页，pages 为总页数
  function pager(el, total, pages) {
    pages = pages || 1;
    var mid = pages > 1 ? '<button class="page-btn">2</button>' + (pages > 3 ? '<button class="page-btn" disabled>…</button>' : '') + (pages > 2 ? '<button class="page-btn">' + pages + '</button>' : '') : '';
    el.innerHTML = '<div class="pagination-info">共 ' + Number(total).toLocaleString() + ' 条</div><div class="pagination-actions">' +
      '<button class="page-btn" disabled>‹</button><button class="page-btn active">1</button>' + mid + '<button class="page-btn"' + (pages > 1 ? '' : ' disabled') + '>›</button>' +
      '<div class="pagination-size"><select><option>20 条/页</option><option>50 条/页</option></select></div>' +
      '<div class="page-jump">跳至 <input> 页</div></div>';
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (menuEl && menuEl.classList.contains('show') && !t.closest('.pop-menu') && !(menuAnchor && menuAnchor.contains(t))) closeMenu();
    var demo = t.closest('[data-demo]');
    if (demo) { toast(demo.getAttribute('data-demo')); return; }
    var opener = t.closest('[data-open]');
    if (opener) { open(opener.getAttribute('data-open')); return; }
    var closer = t.closest('[data-close]');
    if (closer) { var m = closer.closest('.modal-mask, .drawer-mask'); if (m) leave(m); return; }
    if (t.classList.contains('modal-mask') || t.classList.contains('drawer-mask')) { leave(t); return; }

    var tab = t.closest('[data-tab]');
    if (tab) {
      var group = tab.closest('[data-tabs]');
      var name = group.getAttribute('data-tabs');
      group.querySelectorAll('[data-tab]').forEach(function (x) { x.classList.toggle('active', x === tab); });
      document.querySelectorAll('[data-pane^="' + name + ':"]').forEach(function (p) {
        p.classList.toggle('hidden', p.getAttribute('data-pane') !== name + ':' + tab.getAttribute('data-tab'));
      });
      document.dispatchEvent(new CustomEvent('tabchange', { detail: { group: name, tab: tab.getAttribute('data-tab') } }));
      return;
    }
    var sw = t.closest('.switch');
    if (sw && !sw.classList.contains('locked') && !sw.hasAttribute('data-manual')) {
      sw.classList.toggle('on');
      sw.dispatchEvent(new CustomEvent('switch', { bubbles: true, detail: { on: sw.classList.contains('on') } }));
    }
    var chip = t.closest('.chip-select .chip, .filter-chips .filter-chip');
    if (chip && !chip.parentElement.hasAttribute('data-single')) chip.classList.toggle('active');
    if (chip && chip.parentElement.hasAttribute('data-single')) {
      chip.parentElement.querySelectorAll('.chip, .filter-chip').forEach(function (x) { x.classList.toggle('active', x === chip); });
      chip.dispatchEvent(new CustomEvent('chipchange', { bubbles: true }));
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (pickEl && pickEl.classList.contains('show')) { closePick(); return pickFor.focus(); }
    if (menuEl && menuEl.classList.contains('show')) return closeMenu();
    var open = document.querySelectorAll('.modal-mask.show, .drawer-mask.show');
    if (open.length) leave(open[open.length - 1]);
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-select-all')) {
      var id = t.getAttribute('data-select-all');
      document.querySelectorAll('#' + id + ' input.row-check').forEach(function (c) { c.checked = t.checked; });
      syncBatch(id);
    } else if (t.classList.contains('row-check')) {
      var tb = t.closest('tbody');
      if (tb) syncBatch(tb.id);
    }
  });

  window.UI = { toast: toast, open: open, close: close, leave: leave, paging: paging, checked: checked, syncBatch: syncBatch, esc: esc, confirm: confirm, menu: menu, closeMenu: closeMenu, batchMenu: batchMenu, searchSelect: searchSelect, pager: pager };
})();
