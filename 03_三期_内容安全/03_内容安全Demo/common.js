(function () {
  var toastEl;
  function toast(msg, type) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      document.body.appendChild(toastEl);
    }
    toastEl.className = 'toast ' + (type || 'success');
    toastEl.textContent = msg;
    requestAnimationFrame(function () { toastEl.classList.add('show'); });
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, type === 'warning' || type === 'error' ? 3500 : 2200);
  }
  function open(id) { var el = document.getElementById(id); if (el) el.classList.add('show'); }
  function close(id) { var el = document.getElementById(id); if (el) el.classList.remove('show'); }
  function checked(tbodyId) {
    return Array.prototype.slice.call(document.querySelectorAll('#' + tbodyId + ' input.row-check:checked'));
  }
  function syncBatch(tbodyId) {
    var bar = document.querySelector('[data-batch-bar="' + tbodyId + '"]');
    var n = checked(tbodyId).length;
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
    if (all) all.checked = n > 0 && n === total;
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
      var n = checked(tbodyId).length;
      if (!n) return toast('请先勾选需要操作的数据', 'warning');
      menu(btn, items.concat(['-', ['__clear', '清空选择']]), function (k) {
        if (k === '__clear') {
          document.querySelectorAll('#' + tbodyId + ' input.row-check').forEach(function (c) { c.checked = false; });
          return syncBatch(tbodyId);
        }
        fn(k);
      });
    };
    syncBatch(tbodyId);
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
    if (closer) { var m = closer.closest('.modal-mask, .drawer-mask'); if (m) m.classList.remove('show'); return; }
    if (t.classList.contains('modal-mask') || t.classList.contains('drawer-mask')) { t.classList.remove('show'); return; }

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
    if (menuEl && menuEl.classList.contains('show')) return closeMenu();
    var open = document.querySelectorAll('.modal-mask.show, .drawer-mask.show');
    if (open.length) open[open.length - 1].classList.remove('show');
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

  window.UI = { toast: toast, open: open, close: close, checked: checked, syncBatch: syncBatch, esc: esc, confirm: confirm, menu: menu, closeMenu: closeMenu, batchMenu: batchMenu, pager: pager };
})();
