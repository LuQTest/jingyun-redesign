(function () {
  // 公共图片裁剪 + 资源选择器组件（供文章/内容模型表单与栏目组图共用）
  function svgUrl(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
  }

  var SCENES = {
    lobby: svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640"><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb3d9"/><stop offset="1" stop-color="#f3d9b1"/></linearGradient></defs><rect width="960" height="640" fill="url(#g1)"/><circle cx="760" cy="140" r="56" fill="#fff4d6" opacity=".92"/><path d="M0 440 Q200 390 420 430 T960 410 V640 H0Z" fill="#6c8aa8" opacity=".48"/><g fill="#364960"><rect x="80" y="340" width="110" height="210"/><rect x="210" y="385" width="84" height="165"/><rect x="355" y="190" width="66" height="360"/><polygon points="355,190 388,120 421,190"/><rect x="372" y="232" width="32" height="32" fill="#f3d9b1"/><rect x="445" y="360" width="150" height="190"/><rect x="615" y="315" width="102" height="235"/><rect x="735" y="390" width="148" height="160"/></g><rect y="545" width="960" height="95" fill="#243447"/><path d="M0 582 H960" stroke="#5b7696" stroke-width="5" stroke-dasharray="36 24"/></svg>'),
    banner: svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b5998"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><rect width="800" height="450" fill="url(#g2)"/><circle cx="150" cy="110" r="95" fill="#ffffff" opacity=".12"/><circle cx="660" cy="340" r="140" fill="#ffffff" opacity=".1"/><rect x="90" y="140" width="260" height="170" rx="18" fill="#ffffff" opacity=".18"/><rect x="122" y="178" width="160" height="20" rx="10" fill="#ffffff" opacity=".75"/><rect x="122" y="216" width="196" height="14" rx="7" fill="#ffffff" opacity=".5"/><rect x="122" y="246" width="128" height="14" rx="7" fill="#ffffff" opacity=".4"/><g fill="#f5d0fe" opacity=".82"><polygon points="520,310 595,155 670,310"/><polygon points="455,310 515,205 575,310" opacity=".75"/></g></svg>'),
    park: svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 533"><defs><linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93c5fd"/><stop offset="1" stop-color="#fde68a"/></linearGradient></defs><rect width="800" height="533" fill="url(#g3)"/><circle cx="620" cy="110" r="46" fill="#fef9c3"/><path d="M0 360 Q220 290 460 350 T800 330 V533 H0Z" fill="#4d7c0f" opacity=".68"/><path d="M0 415 Q260 365 520 420 T800 400 V533 H0Z" fill="#365314" opacity=".82"/><g fill="#14532d"><circle cx="165" cy="340" r="56"/><circle cx="240" cy="355" r="44"/><circle cx="645" cy="345" r="62"/></g><rect x="158" y="375" width="14" height="65" fill="#78350f"/><rect x="638" y="385" width="16" height="68" fill="#78350f"/></svg>'),
    seal: svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="#f8fafc"/><rect x="44" y="44" width="512" height="512" rx="16" fill="#ffffff" stroke="#e2e8f0" stroke-width="4"/><circle cx="300" cy="300" r="158" fill="none" stroke="#dc2626" stroke-width="14"/><circle cx="300" cy="300" r="134" fill="none" stroke="#dc2626" stroke-width="3" stroke-dasharray="8 6"/><polygon points="300,210 322,276 392,276 335,316 356,382 300,342 244,382 265,316 208,276 278,276" fill="#dc2626"/><rect x="170" y="476" width="260" height="18" rx="9" fill="#cbd5e1"/></svg>'),
    guide: svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#eef2ff"/><rect x="88" y="72" width="624" height="456" rx="22" fill="#ffffff" stroke="#c7d2fe" stroke-width="4"/><rect x="136" y="128" width="220" height="270" rx="14" fill="#dbeafe"/><circle cx="246" cy="222" r="46" fill="#60a5fa"/><path d="M174 352 Q246 286 318 352" fill="#60a5fa"/><rect x="396" y="148" width="248" height="26" rx="13" fill="#4f46e5" opacity=".8"/><rect x="396" y="202" width="220" height="16" rx="8" fill="#94a3b8"/><rect x="396" y="238" width="246" height="16" rx="8" fill="#94a3b8"/><rect x="396" y="274" width="190" height="16" rx="8" fill="#cbd5e1"/><rect x="396" y="330" width="140" height="42" rx="10" fill="#7c3aed" opacity=".85"/></svg>'),
    gif: svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="g4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a7f3d0"/><stop offset="1" stop-color="#34d399"/></linearGradient></defs><rect width="640" height="360" fill="url(#g4)"/><rect x="64" y="64" width="150" height="232" rx="16" fill="#ffffff" opacity=".85"/><rect x="245" y="64" width="150" height="232" rx="16" fill="#ffffff" opacity=".85"/><rect x="426" y="64" width="150" height="232" rx="16" fill="#ffffff" opacity=".85"/><text x="320" y="196" text-anchor="middle" font-size="44" font-weight="800" fill="#065f46" font-family="sans-serif">GIF</text></svg>')
  };

  var LIBRARY = {
    site: [
      { id: 'site-101', name: 'visa-center-lobby.jpg', lib: 'site', format: 'jpg', natW: 1920, natH: 1280, wm: 'on', src: SCENES.lobby, desc: '签证中心大厅' },
      { id: 'site-102', name: 'autumn-hyde-park.jpg', lib: 'site', format: 'jpg', natW: 1600, natH: 1066, wm: 'on', src: SCENES.park, desc: '伦敦街景配图' },
      { id: 'site-103', name: 'official-seal-sample.png', lib: 'site', format: 'png', natW: 800, natH: 800, wm: 'off', wmReason: '上传时跳过', src: SCENES.seal, desc: '公章样例' },
      { id: 'site-104', name: 'passport-photo-guide.jpg', lib: 'site', format: 'jpg', natW: 1200, natH: 900, wm: 'off', wmReason: '功能开启前上传', src: SCENES.guide, desc: '证件照规格示意' },
      { id: 'site-105', name: 'application-steps.gif', lib: 'site', format: 'gif', natW: 640, natH: 360, wm: 'na', wmReason: 'GIF 动图', src: SCENES.gif, desc: '递签步骤动图' }
    ],
    system: [
      { id: 'sys-201', name: 'visa-process-cover.jpg', lib: 'system', format: 'jpg', natW: 1920, natH: 1080, wm: 'on', src: SCENES.banner, desc: '公共库 · 办理流程封面' },
      { id: 'sys-202', name: 'material-checklist.jpg', lib: 'system', format: 'jpg', natW: 1200, natH: 900, wm: 'off', wmReason: '功能开启前上传', src: SCENES.guide, desc: '公共库 · 材料清单示意' },
      { id: 'sys-203', name: 'passport-photo-sample.png', lib: 'system', format: 'png', natW: 800, natH: 800, wm: 'off', wmReason: '上传时跳过', src: SCENES.seal, desc: '公共库 · 证件照样例' }
    ]
  };

  function loadSiteWmCfg() {
    var def = { enabled: true, minSize: 300, type: 'text', size: 'm', text: '中国签证申请服务中心 · 伦敦', color: '#ffffff', pos: 8, tile: false, op: 30 };
    try {
      var raw = localStorage.getItem('jy_wm_site_config');
      if (raw) return Object.assign(def, JSON.parse(raw));
    } catch (e) {}
    return def;
  }
  function loadSysWmCfg() {
    return { enabled: true, minSize: 300, type: 'text', size: 'm', text: '中国签证申请服务中心', color: '#ffffff', pos: 8, tile: false, op: 30 };
  }
  function getWmCfgFor(asset) {
    return asset && asset.lib === 'system' ? loadSysWmCfg() : loadSiteWmCfg();
  }
  function canCropAsset(asset) {
    if (!asset) return false;
    var fmt = String(asset.format || (asset.name || '').split('.').pop() || '').toLowerCase();
    return /^(jpg|jpeg|png|webp)$/.test(fmt) && !asset.animated;
  }

  // 计算裁剪后的水印状态（原资源为 on 且裁剪后宽高均 >= minSize 才加水印）
  function effectiveCropWm(asset) {
    if (!asset) return { wm: 'na', belowMin: false, minSize: 300 };
    var cfg = getWmCfgFor(asset);
    var minSize = cfg.minSize != null ? cfg.minSize : 300;
    if (asset.wm !== 'on') return { wm: asset.wm, belowMin: false, minSize: minSize };
    if (asset.crop && Math.min(asset.crop.w, asset.crop.h) < minSize) {
      return { wm: 'off', belowMin: true, minSize: minSize };
    }
    return { wm: 'on', belowMin: false, minSize: minSize };
  }

  // 水印大小：文字字号 / 图片宽度占裁剪后图宽的比例（与水印配置页一致）
  var WM_SIZE = { s: { text: 0.03, img: 0.1 }, m: { text: 0.04, img: 0.15 }, l: { text: 0.05, img: 0.2 } };
  var measureCtx = document.createElement('canvas').getContext('2d');
  function textWidth(t, fs) {
    measureCtx.font = '700 ' + fs + 'px sans-serif';
    return measureCtx.measureText(t).width;
  }
  // 按输出像素 w × h 生成水印 SVG 内容；文字上限 60% 宽，字号下限 2.5%，仍超出则截断
  function wmSVG(asset, w, h) {
    var cfg = getWmCfgFor(asset), size = WM_SIZE[cfg.size || 'm'];
    var mw, mh, mark;
    if (cfg.type === 'img') {
      mw = w * size.img; mh = mw * 0.36;
      mark = '<rect x="0" y="0" width="' + mw + '" height="' + mh + '" rx="' + mw * 0.06 + '" fill="none" stroke="#fff" stroke-width="' + mw * 0.03 + '"/>' +
        '<text x="' + mw / 2 + '" y="' + mh * 0.71 + '" text-anchor="middle" font-size="' + mw * 0.22 + '" fill="#fff">LOGO</text>';
    } else {
      var t = cfg.text || '中国签证申请服务中心', fs = w * size.text, maxW = w * 0.6;
      if (textWidth(t, fs) > maxW) fs = Math.max(w * 0.025, fs * maxW / textWidth(t, fs));
      if (textWidth(t, fs) > maxW + 1) {
        while (t && textWidth(t + '…', fs) > maxW) t = t.slice(0, -1);
        t += '…';
      }
      mw = textWidth(t, fs); mh = fs * 1.2;
      mark = '<text x="0" y="' + fs * 0.95 + '" font-size="' + fs + '" fill="' + (cfg.color || '#ffffff') + '">' + UI.esc(t) + '</text>';
    }
    var body = '';
    if (cfg.tile) {
      var stepX = mw + w * 0.12, stepY = mh + w * 0.1, d = Math.ceil(Math.sqrt(w * w + h * h) / 2);
      for (var y = -d; y < d; y += stepY) for (var x = -d; x < d; x += stepX) body += '<g transform="translate(' + x + ' ' + y + ')">' + mark + '</g>';
      body = '<g transform="translate(' + w / 2 + ' ' + h / 2 + ') rotate(-30)">' + body + '</g>';
    } else {
      var pos = cfg.pos != null ? cfg.pos : 8, col = pos % 3, row = Math.floor(pos / 3);
      var px = [w * 0.06, (w - mw) / 2, w * 0.94 - mw][col], py = [h * 0.06, (h - mh) / 2, h * 0.94 - mh][row];
      body = '<g transform="translate(' + px + ' ' + py + ')">' + mark + '</g>';
    }
    return '<g class="crop-wm" opacity="' + (cfg.op || 30) / 100 + '" font-family="sans-serif" font-weight="700">' + body + '</g>';
  }

  // 渲染缩略图：完整呈现最终输出效果（裁剪区域 + 水印）
  function renderThumbHTML(asset, w, h) {
    if (!asset) return '';
    var c = asset.crop || { x: 0, y: 0, w: asset.natW, h: asset.natH };
    return '<div class="crop-thumb" style="width:' + (w || 96) + 'px;height:' + (h || 64) + 'px;">' +
      '<svg width="100%" height="100%" viewBox="0 0 ' + c.w + ' ' + c.h + '" style="display:block;">' +
        '<svg width="' + c.w + '" height="' + c.h + '" viewBox="' + [c.x, c.y, c.w, c.h].join(' ') + '" overflow="hidden">' +
          '<image href="' + asset.src + '" width="' + asset.natW + '" height="' + asset.natH + '" preserveAspectRatio="none"/></svg>' +
        (effectiveCropWm(asset).wm === 'on' ? '<svg width="' + c.w + '" height="' + c.h + '" overflow="hidden">' + wmSVG(asset, c.w, c.h) + '</svg>' : '') +
      '</svg></div>';
  }

  // 注入共享样式与弹窗 DOM
  var injected = false;
  function ensureDom() {
    if (injected) return;
    injected = true;
    var style = document.createElement('style');
    style.textContent = [
      '.crop-thumb{border-radius:8px;overflow:hidden;border:1px solid #ececf2;background:#f5f5f5;flex-shrink:0;}',
      '.crop-modal-panel{width:min(760px,94vw);}',
      '.crop-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px;}',
      '.crop-ratios{display:inline-flex;gap:6px;flex-wrap:wrap;}',
      '.crop-ratio{padding:5px 12px;border:1px solid #e5e7eb;border-radius:999px;background:#fff;font-size:12px;color:#595959;cursor:pointer;user-select:none;}',
      '.crop-ratio.active{color:#722ed1;border-color:#d3adf7;background:#f9f0ff;font-weight:600;}',
      '.crop-meta{font-size:12px;color:#595959;display:flex;gap:12px;align-items:center;flex-wrap:wrap;}',
      '.crop-meta b{color:#262626;font-family:"SF Mono",Menlo,Consolas,monospace;}',
      '.crop-stage-wrap{background:#181c24;border-radius:12px;padding:18px;display:grid;place-items:center;min-height:340px;user-select:none;overflow:hidden;}',
      '.crop-canvas{position:relative;display:inline-block;line-height:0;box-shadow:0 8px 24px rgba(0,0,0,.35);}',
      '.crop-canvas img{display:block;width:100%;height:100%;pointer-events:none;}',
      '.crop-wm-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden;}',
      '.crop-box{position:absolute;border:1.5px solid #fff;box-shadow:0 0 0 9999px rgba(15,23,42,.58),inset 0 0 0 1px rgba(114,46,209,.65);cursor:move;touch-action:none;}',
      '.crop-grid{position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(to right,rgba(255,255,255,.35) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.35) 1px,transparent 1px);background-size:33.333% 33.333%;}',
      '.crop-handle{position:absolute;width:10px;height:10px;background:#fff;border:1.5px solid #722ed1;border-radius:2px;}',
      '.crop-handle[data-h="nw"]{top:-5px;left:-5px;cursor:nwse-resize;}',
      '.crop-handle[data-h="n"]{top:-5px;left:50%;margin-left:-5px;cursor:ns-resize;}',
      '.crop-handle[data-h="ne"]{top:-5px;right:-5px;cursor:nesw-resize;}',
      '.crop-handle[data-h="e"]{top:50%;right:-5px;margin-top:-5px;cursor:ew-resize;}',
      '.crop-handle[data-h="se"]{bottom:-5px;right:-5px;cursor:nwse-resize;}',
      '.crop-handle[data-h="s"]{bottom:-5px;left:50%;margin-left:-5px;cursor:ns-resize;}',
      '.crop-handle[data-h="sw"]{bottom:-5px;left:-5px;cursor:nesw-resize;}',
      '.crop-handle[data-h="w"]{top:50%;left:-5px;margin-top:-5px;cursor:ew-resize;}',
      '.crop-notice{margin-top:10px;font-size:12px;color:#8c8c8c;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;}',
      '.crop-warn-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:8px;background:#fffbe6;border:1px solid #ffe58f;color:#874d00;font-size:12px;font-weight:500;}',
      '.res-pick-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:12px;max-height:360px;overflow-y:auto;}',
      '.res-pick-card{border:1px solid #ececf2;border-radius:10px;padding:8px;cursor:pointer;display:grid;gap:6px;background:#fff;transition:all .15s;}',
      '.res-pick-card:hover{border-color:#722ed1;background:#fcf9ff;}',
      '.res-pick-card .crop-thumb{width:100% !important;height:96px !important;}',
      '.res-pick-name{font-size:12px;font-weight:600;color:#262626;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.res-pick-sub{display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:11px;color:#8c8c8c;}'
    ].join('');
    document.head.appendChild(style);

    var wrap = document.createElement('div');
    wrap.innerHTML =
      '<div class="modal-mask" id="cropModal">' +
        '<div class="modal-panel crop-modal-panel">' +
          '<div class="modal-head"><div class="modal-title" id="cropModalTitle">裁剪图片</div><span class="close-x" data-close>×</span></div>' +
          '<div class="modal-body">' +
            '<div class="crop-toolbar">' +
              '<div class="crop-ratios" id="cropRatios">' +
                '<span class="crop-ratio active" data-r="free">自由</span>' +
                '<span class="crop-ratio" data-r="16:9">16:9</span>' +
                '<span class="crop-ratio" data-r="4:3">4:3</span>' +
                '<span class="crop-ratio" data-r="1:1">1:1</span>' +
              '</div>' +
              '<div class="crop-meta">' +
                '<span>原图：<b id="cropNatDim"></b></span>' +
                '<span>输出：<b id="cropOutDim"></b></span>' +
              '</div>' +
            '</div>' +
            '<div class="crop-stage-wrap">' +
              '<div class="crop-canvas" id="cropCanvas">' +
                '<img id="cropImg" alt="">' +
                '<div class="crop-box" id="cropBox">' +
                  '<div class="crop-wm-layer" id="cropWmLayer"></div>' +
                  '<div class="crop-grid"></div>' +
                  '<span class="crop-handle" data-h="nw"></span><span class="crop-handle" data-h="n"></span><span class="crop-handle" data-h="ne"></span>' +
                  '<span class="crop-handle" data-h="e"></span><span class="crop-handle" data-h="se"></span><span class="crop-handle" data-h="s"></span>' +
                  '<span class="crop-handle" data-h="sw"></span><span class="crop-handle" data-h="w"></span>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="crop-notice">' +
              '<span class="crop-warn-pill hidden" id="cropMinWarn"></span>' +
            '</div>' +
          '</div>' +
          '<div class="modal-foot">' +
            '<div class="btn ghost" id="cropResetFull" style="margin-right:auto;">恢复整图</div>' +
            '<div class="btn ghost" data-close>取消</div>' +
            '<div class="btn primary" id="cropConfirmBtn">确定</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="modal-mask" id="resPickModal">' +
        '<div class="modal-panel">' +
          '<div class="modal-head"><div class="modal-title">从资源库选择图片</div><span class="close-x" data-close>×</span></div>' +
          '<div class="modal-body">' +
            '<div class="seg-tabs" id="resPickTabs"><div class="seg-tab active" data-lib="site">站点资源库</div><div class="seg-tab" data-lib="system">公共资源库</div></div>' +
            '<div class="res-pick-grid" id="resPickGrid"></div>' +
          '</div>' +
          '<div class="modal-foot"><div class="btn ghost" data-close>取消</div></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    bindCropperEvents();
    bindPickerEvents();
  }

  // ===== 裁剪弹窗核心交互 =====
  var curAsset = null;
  var curCallback = null;
  var curRatio = null; // null = free, else number w/h
  var dispW = 560, dispH = 360;
  var box = { x: 0, y: 0, w: 0, h: 0 }; // 原图像素坐标
  var MIN_PX = 32;

  function ratioNum(key) {
    if (key === '16:9') return 16 / 9;
    if (key === '4:3') return 4 / 3;
    if (key === '1:1') return 1;
    return null;
  }

  // 水印跟随裁剪框，按裁剪后尺寸实时预览
  function renderBoxWatermark() {
    var layer = document.getElementById('cropWmLayer');
    var on = effectiveCropWm(Object.assign({}, curAsset, { crop: box })).wm === 'on';
    layer.innerHTML = on ? '<svg width="100%" height="100%" viewBox="0 0 ' + box.w + ' ' + box.h + '" preserveAspectRatio="none" style="display:block;">' + wmSVG(curAsset, box.w, box.h) + '</svg>' : '';
  }

  function clampBox() {
    var nw = curAsset.natW, nh = curAsset.natH;
    var minW = Math.min(MIN_PX, nw), minH = Math.min(MIN_PX, nh);
    box.w = Math.max(minW, Math.min(nw, Math.round(box.w)));
    box.h = Math.max(minH, Math.min(nh, Math.round(box.h)));
    box.x = Math.max(0, Math.min(nw - box.w, Math.round(box.x)));
    box.y = Math.max(0, Math.min(nh - box.h, Math.round(box.y)));
  }

  function paintBox() {
    clampBox();
    var scaleX = dispW / curAsset.natW;
    var scaleY = dispH / curAsset.natH;
    var el = document.getElementById('cropBox');
    el.style.left = (box.x * scaleX).toFixed(1) + 'px';
    el.style.top = (box.y * scaleY).toFixed(1) + 'px';
    el.style.width = (box.w * scaleX).toFixed(1) + 'px';
    el.style.height = (box.h * scaleY).toFixed(1) + 'px';
    document.getElementById('cropNatDim').textContent = curAsset.natW + ' × ' + curAsset.natH + ' px';
    document.getElementById('cropOutDim').textContent = box.w + ' × ' + box.h + ' px';

    var eff = effectiveCropWm(Object.assign({}, curAsset, { crop: box }));
    var warnEl = document.getElementById('cropMinWarn');
    warnEl.textContent = '小于 ' + eff.minSize + 'px，不加水印';
    warnEl.classList.toggle('hidden', !eff.belowMin);
    renderBoxWatermark();
  }

  function applyRatio(r) {
    curRatio = r;
    if (!r || !curAsset) return paintBox();
    var nw = curAsset.natW, nh = curAsset.natH;
    var w = nw, h = Math.round(w / r);
    if (h > nh) { h = nh; w = Math.round(h * r); }
    box = { x: Math.round((nw - w) / 2), y: Math.round((nh - h) / 2), w: w, h: h };
    paintBox();
  }

  function isFullImage(b) {
    return b.x === 0 && b.y === 0 && b.w === curAsset.natW && b.h === curAsset.natH;
  }

  function bindCropperEvents() {
    var ratiosEl = document.getElementById('cropRatios');
    ratiosEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-r]'); if (!btn) return;
      ratiosEl.querySelectorAll('.crop-ratio').forEach(function (x) { x.classList.toggle('active', x === btn); });
      applyRatio(ratioNum(btn.getAttribute('data-r')));
    });

    document.getElementById('cropResetFull').onclick = function () {
      ratiosEl.querySelectorAll('.crop-ratio').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-r') === 'free'); });
      curRatio = null;
      box = { x: 0, y: 0, w: curAsset.natW, h: curAsset.natH };
      paintBox();
    };

    document.getElementById('cropConfirmBtn').onclick = function () {
      clampBox();
      var result = isFullImage(box) ? null : { x: box.x, y: box.y, w: box.w, h: box.h };
      UI.close('cropModal');
      if (curCallback) curCallback(result);
    };

    // 拖动与 8 方向缩放
    var drag = null;
    document.getElementById('cropBox').addEventListener('pointerdown', function (e) {
      e.preventDefault();
      var handle = e.target.getAttribute('data-h');
      drag = {
        mode: handle || 'move',
        sx: e.clientX, sy: e.clientY,
        orig: { x: box.x, y: box.y, w: box.w, h: box.h }
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    function onMove(e) {
      if (!drag || !curAsset) return;
      var dx = (e.clientX - drag.sx) * (curAsset.natW / dispW);
      var dy = (e.clientY - drag.sy) * (curAsset.natH / dispH);
      var o = drag.orig, nw = curAsset.natW, nh = curAsset.natH;
      var minW = Math.min(MIN_PX, nw), minH = Math.min(MIN_PX, nh);
      if (drag.mode === 'move') {
        box.x = Math.max(0, Math.min(nw - o.w, Math.round(o.x + dx)));
        box.y = Math.max(0, Math.min(nh - o.h, Math.round(o.y + dy)));
        return paintBox();
      }
      var x1 = o.x, y1 = o.y, x2 = o.x + o.w, y2 = o.y + o.h;
      var m = drag.mode;
      if (m.indexOf('w') > -1) x1 = Math.max(0, Math.min(x2 - minW, o.x + dx));
      if (m.indexOf('e') > -1) x2 = Math.min(nw, Math.max(x1 + minW, o.x + o.w + dx));
      if (m.indexOf('n') > -1) y1 = Math.max(0, Math.min(y2 - minH, o.y + dy));
      if (m.indexOf('s') > -1) y2 = Math.min(nh, Math.max(y1 + minH, o.y + o.h + dy));
      var w = x2 - x1, h = y2 - y1;
      if (curRatio) {
        if (m === 'n' || m === 's') {
          w = Math.min(nw, Math.max(minW, h * curRatio));
          x1 = Math.max(0, Math.min(nw - w, o.x + (o.w - w) / 2));
        } else {
          h = w / curRatio;
          if (m.indexOf('n') > -1) {
            y1 = y2 - h;
            if (y1 < 0) { y1 = 0; h = y2; w = h * curRatio; if (m.indexOf('w') > -1) x1 = x2 - w; }
          } else {
            if (y1 + h > nh) { h = nh - y1; w = h * curRatio; if (m.indexOf('w') > -1) x1 = x2 - w; }
          }
        }
      }
      box = { x: Math.round(x1), y: Math.round(y1), w: Math.round(w), h: Math.round(h) };
      paintBox();
    }
    function onUp() {
      drag = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    }
  }

  function openCropper(asset, onConfirm) {
    ensureDom();
    if (!canCropAsset(asset)) return UI.toast('仅支持裁剪静态 JPG / PNG / WebP 图片', 'warning');
    curAsset = asset;
    curCallback = onConfirm;
    curRatio = null;
    document.getElementById('cropModalTitle').textContent = '裁剪图片 · ' + asset.name;
    document.querySelectorAll('#cropRatios .crop-ratio').forEach(function (x) {
      x.classList.toggle('active', x.getAttribute('data-r') === 'free');
    });

    // 按容器最大宽高 640×340 等比展示
    var maxW = 640, maxH = 340;
    var ratio = asset.natW / asset.natH;
    if (maxW / maxH > ratio) { dispH = maxH; dispW = Math.round(maxH * ratio); }
    else { dispW = maxW; dispH = Math.round(maxW / ratio); }

    var canvas = document.getElementById('cropCanvas');
    canvas.style.width = dispW + 'px';
    canvas.style.height = dispH + 'px';
    document.getElementById('cropImg').src = asset.src;

    // 再次打开保留上次的裁剪框
    box = asset.crop
      ? { x: asset.crop.x, y: asset.crop.y, w: asset.crop.w, h: asset.crop.h }
      : { x: 0, y: 0, w: asset.natW, h: asset.natH };
    paintBox();
    UI.open('cropModal');
  }

  // ===== 资源库选择器 =====
  var pickCb = null, curLib = 'site';
  function renderPicker() {
    var grid = document.getElementById('resPickGrid');
    var list = LIBRARY[curLib] || [];
    grid.innerHTML = list.map(function (it, i) {
      var wmTag = it.wm === 'on'
        ? '<span class="mini-tag green">已加水印</span>'
        : it.wm === 'off' ? '<span class="mini-tag">未加水印</span>' : '<span class="mini-tag" style="color:#bfbfbf;">' + UI.esc(it.wmReason || '不适用') + '</span>';
      return '<div class="res-pick-card" data-pi="' + i + '">' +
        renderThumbHTML(it) +
        '<div class="res-pick-name" title="' + UI.esc(it.name) + '">' + UI.esc(it.name) + '</div>' +
        '<div class="res-pick-sub"><span>' + it.natW + '×' + it.natH + '</span>' + wmTag + '</div>' +
      '</div>';
    }).join('');
  }
  function bindPickerEvents() {
    var tabs = document.getElementById('resPickTabs');
    tabs.addEventListener('click', function (e) {
      var t = e.target.closest('[data-lib]'); if (!t) return;
      curLib = t.getAttribute('data-lib');
      tabs.querySelectorAll('.seg-tab').forEach(function (x) { x.classList.toggle('active', x === t); });
      renderPicker();
    });
    document.getElementById('resPickGrid').addEventListener('click', function (e) {
      var c = e.target.closest('[data-pi]'); if (!c) return;
      var src = LIBRARY[curLib][+c.getAttribute('data-pi')];
      UI.close('resPickModal');
      if (pickCb) pickCb(Object.assign({}, src, { crop: null }));
    });
  }
  function pickResource(cb) {
    ensureDom();
    pickCb = cb;
    curLib = 'site';
    document.querySelectorAll('#resPickTabs .seg-tab').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-lib') === 'site'); });
    renderPicker();
    UI.open('resPickModal');
  }

  // 模拟本地上传（原图按站点水印配置入库）
  var uploadSeq = 0;
  function simulateUpload(sourceModule) {
    uploadSeq++;
    var cfg = loadSiteWmCfg();
    var sample = uploadSeq % 2 ? LIBRARY.site[1] : LIBRARY.site[0];
    var modOn = sourceModule === 'column' ? (cfg.modules ? cfg.modules.column !== false : true) : true;
    var wmOn = cfg.enabled && modOn && Math.min(sample.natW, sample.natH) >= (cfg.minSize || 300);
    return Object.assign({}, sample, {
      id: 'up-' + Date.now() + '-' + uploadSeq,
      name: 'upload-' + uploadSeq + '.jpg',
      lib: 'site',
      wm: wmOn ? 'on' : 'off',
      wmReason: wmOn ? '' : (!cfg.enabled ? '水印已关闭' : '模块未启用'),
      crop: null
    });
  }

  window.Cropper = {
    SCENES: SCENES,
    LIBRARY: LIBRARY,
    canCrop: canCropAsset,
    effectiveWm: effectiveCropWm,
    renderThumb: renderThumbHTML,
    open: openCropper,
    pickResource: pickResource,
    simulateUpload: simulateUpload,
    // 仅供自动化测试直接设置选区坐标
    _setBox: function (b) { box = Object.assign({}, b); paintBox(); },
    _getBox: function () { return Object.assign({}, box); }
  };
})();
