/* ============================================================
 * momo78 · 编辑台逻辑
 * 左栏分面板（制作 / 外观 / 数据 / 我的），右栏手机壳实时预览。
 * 数据来自 config.js；本地改动自动存 localStorage，导出后可同步仓库。
 * ============================================================ */

(function () {
  var cfg = window.SITE_CONFIG || { profile: {}, links: [] };
  var STORAGE_KEY = "momo78-state-v1";
  // 草稿结构版本号：升级后旧草稿自动失效，回退到 config.js 正式清单，避免旧空草稿压住新配置
  var STATE_VERSION = 15;

  // 主题预设（后续美化包可继续往里加）
  var THEMES = [
    { id: "light",  name: "暖米白", scope: "both", bg: "#f2efe9", card: "#faf7f2", field: "#e9e4db", cardText: "#23211d", btn: "#007aff", btnText: "#ffffff", bar: "rgba(255,255,255,0.92)" },
    { id: "blue",   name: "雾蓝",   scope: "both", bg: "#c3d6e8", card: "#e6eef5", field: "#d8e4ef", cardText: "#1c2a3a", btn: "#007aff", btnText: "#ffffff", bar: "rgba(255,255,255,0.9)" },
    { id: "ink",    name: "深灰",   scope: "both", bg: "#16181b", card: "#2c2c2e", field: "#3a3a3c", cardText: "#f2f2f4", btn: "#0a84ff", btnText: "#ffffff", bar: "rgba(255,255,255,0.16)" },
    { id: "sky",    name: "晴空蓝", scope: "site", bg: "#dbe9f6", card: "#eef4fb", field: "#d6e6f5", cardText: "#1c2a3a", btn: "#007aff", btnText: "#ffffff", bar: "rgba(255,255,255,0.9)" },
    { id: "minty",  name: "青粉",   scope: "site", thumb: "linear-gradient(160deg,#b8ecec 0%,#f3d9e6 100%)", bg: "#d7f2f1", card: "#e6f4f2", field: "#e8f0f2", cardText: "#1f3a3a", btn: "#2eb8b8", btnText: "#ffffff", bar: "rgba(255,255,255,0.9)" },
    { id: "stone",  name: "暖灰",   scope: "both", bg: "#e7e4df", card: "#f2f0ec", field: "#ddd8d0", cardText: "#2a2823", btn: "#007aff", btnText: "#ffffff", bar: "rgba(255,255,255,0.9)" },
  ];

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed._v === STATE_VERSION) return parsed;
      }
    } catch (e) {}
    return null;
  }

  var saved = loadState();

  function defaultTheme() {
    return { bg: "#16181b", card: "#2c2c2e", field: "#3a3a3c", cardText: "#f2f2f4", btn: "#0a84ff", btnText: "#ffffff", preset: "ink" };
  }

  // 兼容旧草稿：旧的单一 theme 同时作为后台与主页皮肤
  var legacyTheme = saved && saved.theme ? saved.theme : (cfg.theme || {});
  var state = saved || {
    profile: {
      name: cfg.profile?.name || "未命名",
      bio: cfg.profile?.bio || "",
      avatar: cfg.profile?.avatar || "",
    },
    themeStudio: Object.assign(defaultTheme(), legacyTheme),
    themeSite: Object.assign(defaultTheme(), legacyTheme),
    links: (Array.isArray(cfg.links) ? cfg.links : []).map(function (l) {
      return {
        type: l.type || "link",
        title: l.title || "",
        url: l.url || "",
        desc: l.desc || "",
        remark: l.remark || "",
        icon: l.icon || "",
        group: l.group || "",
        pin: !!l.pin,
        text: l.text || "",
        image: l.image || "",
        level: l.level || "",
        defaultCollapsed: !!l.defaultCollapsed,
        enabled: l.enabled !== false,
      };
    }),
  };
  if (!state.themeStudio) state.themeStudio = Object.assign(defaultTheme(), legacyTheme);
  if (!state.themeSite) state.themeSite = Object.assign(defaultTheme(), legacyTheme);
  // 内置预设的颜色以最新预设为准，校正旧草稿里存下的旧色；自定义(custom)不动
  [state.themeStudio, state.themeSite].forEach(function (th, i) {
    var p = THEMES.find(function (x) { return x.id === th.preset; });
    // 模板已被删除，或后台皮肤命中仅主页模板，旧草稿一律回退深灰
    if (!p || (i === 0 && p.scope === "site")) {
      th.preset = "ink";
      p = THEMES.find(function (x) { return x.id === "ink"; });
    }
    if (p) { th.bg = p.bg; th.bgGrad = p.thumb || ""; th.card = p.card; th.field = p.field; th.cardText = p.cardText; th.btn = p.btn; th.btnText = p.btnText; }
  });
  saveState();
  // 旧草稿/旧配置里没有 type 的块，统一按链接处理
  state.links.forEach(function (b) {
    if (!b.type) b.type = "link";
    if (b.type === "heading" && typeof b.defaultCollapsed !== "boolean") b.defaultCollapsed = false;
  });

  // 模块定义：选择面板里列出的可添加块
  var MODULES = [
    { type: "link",    icon: "🔗", name: "链接直达",   desc: "点击进入任意网址、社交主页、公众号等" },
    { type: "heading", icon: "H",  name: "组标题",     desc: "给下面的入口分一组小标题" },
    { type: "divider", icon: "┊",  name: "分割线",     desc: "两组之间一条分隔线" },
    { type: "text",    icon: "Aa", name: "文本块",     desc: "一段介绍文字，不跳转" },
    { type: "copy",    icon: "⧉",  name: "可复制文本", desc: "微信号/邮箱/手机号，点一下复制" },
    { type: "banner",  icon: "🖼", name: "横幅图",     desc: "顶部一张封面横幅图" },
    { type: "qrcode",  icon: "▦",  name: "二维码",     desc: "把主页或指定链接生成扫码二维码" },
  ];

  function makeBlock(type) {
    var base = { type: type || "link", enabled: true };
    if (type === "link")    return Object.assign(base, { title: "新链接", url: "", desc: "", icon: "", group: "", pin: false, text: "" });
    if (type === "heading") return Object.assign(base, { title: "小标题", text: "", level: "", defaultCollapsed: false });
    if (type === "divider") return base;
    if (type === "text")    return Object.assign(base, { text: "一段介绍文字" });
    if (type === "copy")    return Object.assign(base, { title: "微信号", text: "" });
    if (type === "banner")  return Object.assign(base, { image: "", text: "" });
    if (type === "qrcode")  return Object.assign(base, { title: "扫码访问", text: "" });
    return base;
  }

  function saveState() {
    try { state._v = STATE_VERSION; localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  // ---------- DOM 引用 ----------
  var edName = document.getElementById("ed-name");
  var edBio = document.getElementById("ed-bio");
  var edAvatar = document.getElementById("ed-avatar");
  var edAvatarFile = document.getElementById("ed-avatar-file");
  var edAvatarClear = document.getElementById("ed-avatar-clear");
  var linkList = document.getElementById("link-list");
  var searchInput = document.getElementById("block-search");
  var searchQuery = "";

  var pvAvatar = document.getElementById("pv-avatar");
  var pvName = document.getElementById("pv-name");
  var pvBio = document.getElementById("pv-bio");
  var pvLinks = document.getElementById("pv-links");

  var studioView = document.getElementById("studio-view");
  var shareView = document.getElementById("share-view");
  var svAvatar = document.getElementById("sv-avatar");
  var svName = document.getElementById("sv-name");
  var svBio = document.getElementById("sv-bio");
  var svLinks = document.getElementById("sv-links");

  edName.value = state.profile.name;
  edBio.value = state.profile.bio;

  edName.addEventListener("input", function () {
    state.profile.name = edName.value; saveState(); renderPreview();
  });
  edBio.addEventListener("input", function () {
    state.profile.bio = edBio.value; saveState(); renderPreview();
  });

  // 头像更换：点头像选本地图，压缩裁成正方形后存草稿
  if (edAvatar) edAvatar.addEventListener("click", function () { edAvatarFile.click(); });
  if (edAvatarFile) edAvatarFile.addEventListener("change", function () {
    var f = edAvatarFile.files && edAvatarFile.files[0];
    if (!f) return;
    fileToAvatarDataUrl(f, function (dataUrl) {
      state.profile.avatar = dataUrl;
      saveState(); renderPreview();
    });
    edAvatarFile.value = "";
  });
  if (edAvatarClear) edAvatarClear.addEventListener("click", function () {
    state.profile.avatar = "";
    saveState(); renderPreview();
  });

  function fileToAvatarDataUrl(file, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var size = 200;
        var canvas = document.createElement("canvas");
        canvas.width = size; canvas.height = size;
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#f7f8fa";
        ctx.fillRect(0, 0, size, size);
        var scale = Math.max(size / img.width, size / img.height);
        var sw = size / scale, sh = size / scale;
        var sx = (img.width - sw) / 2, sy = (img.height - sh) / 2;
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
        cb(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = function () { alert("图片读取失败，换一张试试。"); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function fileToBannerDataUrl(file, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var maxW = 800;
        var scale = Math.min(1, maxW / img.width);
        var w = Math.round(img.width * scale);
        var h = Math.round(img.height * scale);
        var canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#f7f8fa";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        cb(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = function () { alert("图片读取失败，换一张试试。"); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function fillAvatar(el, avatar, name) {
    el.innerHTML = "";
    if (avatar) {
      var img = document.createElement("img");
      img.src = avatar;
      el.appendChild(img);
    } else {
      el.textContent = (name || "?").trim().charAt(0).toUpperCase();
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      searchQuery = searchInput.value;
      renderEditor();
    });
  }

  function addBlock(type) {
    state.links.push(makeBlock(type));
    saveState(); renderEditor(); renderPreview();
  }

  // 快捷入口：直接加链接
  document.getElementById("btn-add-link").addEventListener("click", function () {
    addBlock("link");
  });

  // 模块选择面板
  var moduleModal = document.getElementById("module-modal");
  var moduleList = document.getElementById("module-list");

  MODULES.forEach(function (m) {
    var row = document.createElement("button");
    row.type = "button";
    row.className = "module-item";
    row.innerHTML =
      '<span class="module-item-icon">' + m.icon + "</span>" +
      '<span class="module-item-main"><span class="module-item-name">' + m.name + "</span>" +
      '<span class="module-item-desc">' + m.desc + "</span></span>" +
      '<span class="module-item-add">添加</span>';
    row.addEventListener("click", function () {
      addBlock(m.type);
      closeModuleModal();
    });
    moduleList.appendChild(row);
  });

  function openModuleModal() { moduleModal.hidden = false; }
  function closeModuleModal() { moduleModal.hidden = true; }
  document.getElementById("btn-add-module").addEventListener("click", openModuleModal);
  document.getElementById("module-modal-close").addEventListener("click", closeModuleModal);
  moduleModal.addEventListener("click", function (e) { if (e.target === moduleModal) closeModuleModal(); });

  // 空列表提示：插在按钮下方，仅无块时显示
  var emptyHint = document.createElement("div");
  emptyHint.className = "empty-hint";
  emptyHint.textContent = "点上面「＋ 添加链接」快速加入口，或「＋ 添加模块」选其他类型";
  document.getElementById("editor").insertBefore(emptyHint, linkList);

  // ---------- 顶部面板切换 ----------
  var tabs = document.querySelectorAll(".topnav-tabs .tab");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-panel");
      tabs.forEach(function (t) { t.classList.toggle("active", t === tab); });
      // 左栏里的面板卡片各自隐藏；制作面板下的操作行/列表/页脚跟随面板名
      document.querySelectorAll(".editor [data-panel]").forEach(function (el) {
        el.hidden = el.getAttribute("data-panel") !== target;
      });
      // 切到密钥页时重建列表，保证和最新卡片对得上
      if (target === "panel-vault") renderVaultList();
    });
  });

  // ---------- 外观：主题预设 + 颜色 ----------
  var skinTarget = "site"; // 后台 studio / 主页 site
  var themeGrid = document.getElementById("theme-grid");
  var optBg = document.getElementById("opt-bg");
  var optCard = document.getElementById("opt-card");
  var optCardText = document.getElementById("opt-card-text");
  var optBtn = document.getElementById("opt-btn");
  var optBtnText = document.getElementById("opt-btn-text");
  var optBgHex = document.getElementById("opt-bg-hex");
  var optCardHex = document.getElementById("opt-card-hex");
  var optCardTextHex = document.getElementById("opt-card-text-hex");
  var optBtnHex = document.getElementById("opt-btn-hex");
  var optBtnTextHex = document.getElementById("opt-btn-text-hex");

  function currentTheme() {
    return skinTarget === "studio" ? state.themeStudio : state.themeSite;
  }

  // 皮肤切换：后台 / 主页
  var skinTabs = document.querySelectorAll(".skin-tab");
  function syncSkinTabs() {
    skinTabs.forEach(function (t) { t.classList.toggle("active", t.dataset.target === skinTarget); });
  }
  skinTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      skinTarget = tab.getAttribute("data-target");
      syncSkinTabs();
      renderThemeGrid();
      applyTheme();
    });
  });
  syncSkinTabs();

  function visibleThemes() {
    return THEMES.filter(function (t) { return skinTarget === "studio" ? t.scope !== "site" : true; });
  }
  function renderThemeGrid() {
    themeGrid.innerHTML = "";
    var isStudio = skinTarget === "studio";
    visibleThemes().forEach(function (t) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "theme-chip" + (isStudio ? "" : " thumb");
      chip.dataset.id = t.id;
      chip.title = t.name;
      chip.style.background = t.thumb || t.bg;
      var barColor = t.bar || "rgba(255,255,255,0.85)";
      if (isStudio) {
        chip.innerHTML =
          '<div class="bar"></div><div class="bar short"></div><div class="bar"></div>';
        chip.querySelectorAll(".bar").forEach(function (b) { b.style.background = barColor; });
      } else {
        chip.innerHTML =
          '<div class="avatar"></div><div class="bar title"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>';
        chip.querySelectorAll(".avatar, .bar").forEach(function (b) { b.style.background = barColor; });
      }
      chip.addEventListener("click", function () {
        var th = currentTheme();
        th.preset = t.id;
        th.bg = t.bg; th.bgGrad = t.thumb || ""; th.card = t.card; th.field = t.field; th.cardText = t.cardText;
        th.btn = t.btn; th.btnText = t.btnText;
        saveState(); applyTheme(); refreshSkins(); renderPreview();
      });
      themeGrid.appendChild(chip);
    });
  }
  renderThemeGrid();

  function bindColor(colorEl, hexEl, key) {
    colorEl.addEventListener("input", function () {
      var th = currentTheme();
      th[key] = colorEl.value; hexEl.value = colorEl.value;
      if (key === "bg") th.bgGrad = "";
      th.preset = "custom"; saveState(); applyTheme(); refreshSkins(); renderPreview();
    });
    hexEl.addEventListener("input", function () {
      var v = hexEl.value.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(v)) {
        var th = currentTheme();
        th[key] = v; colorEl.value = v;
        if (key === "bg") th.bgGrad = "";
        saveState(); applyTheme(); refreshSkins(); renderPreview();
      }
    });
  }
  bindColor(optBg, optBgHex, "bg");
  bindColor(optCard, optCardHex, "card");
  bindColor(optCardText, optCardTextHex, "cardText");
  bindColor(optBtn, optBtnHex, "btn");
  bindColor(optBtnText, optBtnTextHex, "btnText");

  function applyTheme() {
    var th = currentTheme();
    // 只刷新外观面板里的色板与预设描边，不动已套到 DOM 上的皮肤变量
    optBg.value = th.bg || "#16181b"; optBgHex.value = th.bg || "#16181b";
    optCard.value = th.card || "#2c2c2e"; optCardHex.value = th.card || "#2c2c2e";
    optCardText.value = th.cardText || "#f2f2f4"; optCardTextHex.value = th.cardText || "#f2f2f4";
    optBtn.value = th.btn || "#0a84ff"; optBtnHex.value = th.btn || "#0a84ff";
    optBtnText.value = th.btnText || "#ffffff"; optBtnTextHex.value = th.btnText || "#ffffff";
    document.querySelectorAll("#theme-grid .theme-chip").forEach(function (c) {
      c.classList.toggle("active", c.dataset.id === th.preset);
    });
  }

  // ---------- 导出 / 导入 ----------
  document.getElementById("btn-export-config").addEventListener("click", function () {
    var cleanLinks = state.links.map(function (l) {
      return {
        type: l.type || "link",
        title: l.title || "", url: l.url || "", desc: l.desc || "", remark: l.remark || "", icon: l.icon || "",
        group: l.group || "", pin: !!l.pin, text: l.text || "", image: l.image || "",
        level: l.level || "", defaultCollapsed: !!l.defaultCollapsed, enabled: l.enabled !== false,
      };
    });
    var out = { profile: state.profile, themeStudio: state.themeStudio, themeSite: state.themeSite, links: cleanLinks };
    var text = "window.SITE_CONFIG = " + JSON.stringify(out, null, 2) + ";\n";
    copyText(text);
    alert("配置已复制，把这段内容发给助手，就能同步到线上主页。");
  });

  var importFile = document.getElementById("import-file");
  var dedupeModal = document.getElementById("dedupe-modal");
  var dedupeList = document.getElementById("dedupe-list");
  var pendingImport = null; // 暂存本次待导入内容，等查重选择后再落盘

  document.getElementById("btn-import-config").addEventListener("click", function () { importFile.click(); });

  function normUrl(u) {
    if (!u) return "";
    var s = String(u).trim().toLowerCase();
    s = s.replace(/^https?:\/\//, "");
    s = s.replace(/^www\./, "");
    s = s.replace(/[?#].*$/, "");
    s = s.replace(/\/+$/, "");
    return s;
  }

  function blockKey(b) {
    if ((b.type || "link") === "link") {
      var u = normUrl(b.url);
      return "link:" + (u || ("title:" + (b.title || "").trim().toLowerCase()));
    }
    return b.type + ":" + (b.title || "").trim().toLowerCase() + ":" + (b.text || "").trim().toLowerCase();
  }

  function normalizeImportBlock(l) {
    return {
      type: l.type || "link",
      title: l.title || "", url: l.url || "", desc: l.desc || "", remark: l.remark || "", icon: l.icon || "",
      group: l.group || "", pin: !!l.pin, text: l.text || "", image: l.image || "",
      level: l.level || "", defaultCollapsed: !!l.defaultCollapsed, enabled: l.enabled !== false,
    };
  }

  function uniquifyTitle(title, existing) {
    var base = (title || "未命名").trim() || "未命名";
    var names = existing.map(function (b) { return (b.title || "").trim(); });
    var candidate = base, n = 2;
    while (names.indexOf(candidate) >= 0) { candidate = base + "（" + n + "）"; n++; }
    return candidate;
  }

  function applyImport(mode) {
    if (!pendingImport) return;
    var p = pendingImport;
    if (p.profile) state.profile = Object.assign(state.profile, p.profile);
    if (p.themeStudio) state.themeStudio = Object.assign(state.themeStudio, p.themeStudio);
    if (p.themeSite) state.themeSite = Object.assign(state.themeSite, p.themeSite);
    else if (p.theme) state.themeSite = Object.assign(state.themeSite, p.theme);

    var existing = state.links;
    var keyIndex = new Map();
    existing.forEach(function (b, idx) { keyIndex.set(blockKey(b), idx); });

    p.links.forEach(function (raw) {
      var b = Object.assign({}, raw);
      var k = blockKey(b);
      if (keyIndex.has(k)) {
        if (mode === "overwrite") {
          existing[keyIndex.get(k)] = b;
        } else if (mode === "rename") {
          if (b.title) b.title = uniquifyTitle(b.title, existing);
          else b.text = uniquifyTitle(b.text, existing);
          existing.push(b);
          keyIndex.set(blockKey(b), existing.length - 1);
        }
        // cancel：不追加任何导入条目
      } else {
        existing.push(b);
        keyIndex.set(k, existing.length - 1);
      }
    });

    pendingImport = null;
    saveState(); applyTheme(); refreshSkins(); renderEditor(); renderPreview();
  }

  function renderDedupeList(dupes) {
    dedupeList.innerHTML = "";
    dupes.forEach(function (d) {
      var row = document.createElement("div");
      row.className = "dedupe-item";
      var existTitle = (d.existing.title || d.existing.text || "未命名").trim();
      var inTitle = (d.incoming.title || d.incoming.text || "未命名").trim();
      row.innerHTML =
        '<div class="dedupe-line"><span class="dedupe-tag">现有</span><span class="dedupe-name"></span>' +
        (d.existing.url ? '<span class="dedupe-url"></span>' : "") + "</div>" +
        '<div class="dedupe-line"><span class="dedupe-tag incoming">导入</span><span class="dedupe-name"></span>' +
        (d.incoming.url ? '<span class="dedupe-url"></span>' : "") + "</div>";
      row.querySelectorAll(".dedupe-name")[0].textContent = existTitle;
      row.querySelectorAll(".dedupe-name")[1].textContent = inTitle;
      if (d.existing.url) row.querySelectorAll(".dedupe-url")[0].textContent = d.existing.url;
      if (d.incoming.url) row.querySelectorAll(".dedupe-url")[1].textContent = d.incoming.url;
      dedupeList.appendChild(row);
    });
  }

  importFile.addEventListener("change", function () {
    var f = importFile.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var raw = String(reader.result);
        var json = raw.replace(/^\s*window\.SITE_CONFIG\s*=\s*/, "").replace(/;\s*$/, "");
        var obj = JSON.parse(json);
        var incoming = (Array.isArray(obj.links) ? obj.links : []).map(normalizeImportBlock);

        var existingKeys = new Map();
        state.links.forEach(function (b, idx) { existingKeys.set(blockKey(b), idx); });
        var dupes = [];
        incoming.forEach(function (b) {
          var k = blockKey(b);
          if (existingKeys.has(k)) dupes.push({ existing: state.links[existingKeys.get(k)], incoming: b });
        });

        pendingImport = {
          profile: obj.profile, themeStudio: obj.themeStudio, themeSite: obj.themeSite,
          theme: obj.theme, links: incoming,
        };

        if (dupes.length === 0) {
          applyImport("merge");
          alert("配置已导入到本机草稿。");
          return;
        }
        renderDedupeList(dupes);
        dedupeModal.hidden = false;
      } catch (e) { alert("导入失败：文件格式不对。"); }
    };
    reader.readAsText(f);
  });

  document.getElementById("dedupe-cancel").addEventListener("click", function () {
    pendingImport = null;
    dedupeModal.hidden = true;
  });
  document.getElementById("dedupe-rename").addEventListener("click", function () {
    dedupeModal.hidden = true;
    applyImport("rename");
    alert("重复条目已改名追加，其余条目已并入。");
  });
  document.getElementById("dedupe-overwrite").addEventListener("click", function () {
    dedupeModal.hidden = true;
    applyImport("overwrite");
    alert("重复条目已用导入内容覆盖，其余条目已并入。");
  });

  // ---------- 后台块卡片渲染 ----------
  var dragIndex = -1;

  function blockMatch(b, q) {
    var hay = [b.title, b.url, b.desc, b.remark, b.text, b.group].join(" ").toLowerCase();
    return hay.indexOf(q) >= 0;
  }

  function renderEditor() {
    linkList.innerHTML = "";
    var q = searchQuery.trim().toLowerCase();
    var visible = state.links.map(function (b, i) { return { b: b, i: i }; })
      .filter(function (x) { return !q || blockMatch(x.b, q); });
    var noBlock = state.links.length === 0;
    var noMatch = !!q && visible.length === 0;
    linkList.style.display = (noBlock || noMatch) ? "none" : "";
    emptyHint.style.display = noBlock ? "" : "none";
    emptyHint.textContent = noBlock
      ? "点上面「＋ 添加链接」快速加入口，或「＋ 添加模块」选其他类型"
      : "没有匹配「" + searchQuery.trim() + "」的条目";
    if (noBlock || noMatch) return;
    visible.forEach(function (x) {
      var block = x.b;
      var i = x.i;
      var card = document.createElement("div");
      card.className = "link-card-edit";

      var top = document.createElement("div");
      top.className = "link-edit-top";

      var handle = document.createElement("span");
      handle.className = "drag-handle";
      handle.textContent = "⠿";

      // 整张卡片都可拖拽；点在输入框/按钮/开关上时不触发，避免影响编辑
      card.draggable = true;
      card.addEventListener("dragstart", function (e) {
        if (e.target.closest && e.target.closest("input,textarea,button,label,.switch")) {
          e.preventDefault();
          return;
        }
        dragIndex = i;
        card.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(i));
      });
      card.addEventListener("dragend", function () {
        card.classList.remove("dragging");
      });
      card.addEventListener("dragover", function (e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        card.classList.add("drop-target");
      });
      card.addEventListener("dragleave", function () { card.classList.remove("drop-target"); });
      card.addEventListener("drop", function (e) {
        e.preventDefault();
        card.classList.remove("drop-target");
        var from = parseInt(e.dataTransfer.getData("text/plain"), 10);
        if (isNaN(from) || from === i) return;
        var moved = state.links.splice(from, 1)[0];
        var insertAt = from < i ? i - 1 : i;
        state.links.splice(insertAt, 0, moved);
        saveState(); renderEditor(); renderPreview();
      });

      var fields = document.createElement("div");
      fields.className = "link-edit-fields";
      buildEditorFields(block, fields, top);

      var sw = document.createElement("label");
      sw.className = "switch";
      var swInput = document.createElement("input");
      swInput.type = "checkbox";
      swInput.checked = block.enabled;
      swInput.addEventListener("change", function () { block.enabled = swInput.checked; saveState(); renderPreview(); });
      var track = document.createElement("span");
      track.className = "track";
      sw.appendChild(swInput);
      sw.appendChild(track);

      top.appendChild(handle);
      top.appendChild(fields);
      top.appendChild(sw);

      var tools = document.createElement("div");
      tools.className = "link-edit-tools";

      if (block.type === "link") {
        tools.appendChild(toolBtn("↗", "访问", function () { if (block.url) window.open(block.url, "_blank"); }));
        tools.appendChild(toolBtn("⧉", "复制链接", function () { copyText(block.url); }));
        var pinBtn = toolBtn("📌", block.pin ? "取消置顶" : "置顶", function () {
          block.pin = !block.pin;
          saveState(); renderEditor(); renderPreview();
        });
        if (block.pin) pinBtn.classList.add("tool-active");
        tools.appendChild(pinBtn);
        tools.appendChild(toolBtn("＋", "添加说明或备注", function () {
          block._menuOpen = !block._menuOpen;
          renderEditor();
        }));
      }
      var spacer = document.createElement("span");
      spacer.className = "spacer";
      tools.appendChild(spacer);

      if (block.type === "copy") {
        tools.appendChild(toolBtn("⧉", "复制内容", function () { copyText(block.text); }));
      }

      tools.appendChild(toolBtn("📋", "复制卡片", function () {
        state.links.splice(i + 1, 0, Object.assign({}, block));
        saveState(); renderEditor(); renderPreview();
      }));
      tools.appendChild(toolBtn("🗑", "删除", function () {
        state.links.splice(i, 1);
        saveState(); renderEditor(); renderPreview();
      }));

      card.appendChild(top);

      // 链接卡片：说明简介 / 备注 按需添加菜单
      if (block.type === "link") {
        var descOn = block.showDesc || block.desc;
        var remarkOn = block.showRemark || block.remark;
        if (block._menuOpen && (!descOn || !remarkOn)) {
          var menu = document.createElement("div");
          menu.className = "field-add-menu";
          if (!descOn) menu.appendChild(menuItem("说明简介", function () {
            block.showDesc = true; block._menuOpen = false;
            saveState(); renderEditor(); renderPreview();
          }));
          if (!remarkOn) menu.appendChild(menuItem("备注", function () {
            block.showRemark = true; block._menuOpen = false;
            saveState(); renderEditor(); renderPreview();
          }));
          card.appendChild(menu);
        }
      }

      card.appendChild(tools);
      linkList.appendChild(card);
    });
  }

  // 按块类型生成后台编辑字段
  function buildEditorFields(block, fields, top) {
    var titleInput, urlInput, textInput, copyInput;
    if (block.type === "heading") {
      titleInput = document.createElement("textarea");
      titleInput.className = "field title";
      titleInput.rows = 2;
      titleInput.value = block.title;
      titleInput.placeholder = "点此输入分组标题（支持换行）";
      titleInput.addEventListener("input", function () { block.title = titleInput.value; saveState(); renderPreview(); });
      fields.appendChild(titleInput);

      var collapseRow = document.createElement("div");
      collapseRow.className = "heading-collapse-row";
      var collapseLabel = document.createElement("span");
      collapseLabel.className = "heading-collapse-label";
      collapseLabel.textContent = "默认收起后续链接";
      var cSw = document.createElement("label");
      cSw.className = "switch";
      var cInput = document.createElement("input");
      cInput.type = "checkbox";
      cInput.checked = !!block.defaultCollapsed;
      cInput.addEventListener("change", function () { block.defaultCollapsed = cInput.checked; saveState(); renderPreview(); });
      var cTrack = document.createElement("span");
      cTrack.className = "track";
      cSw.appendChild(cInput);
      cSw.appendChild(cTrack);
      collapseRow.appendChild(collapseLabel);
      collapseRow.appendChild(cSw);
      fields.appendChild(collapseRow);

      var hint = document.createElement("div");
      hint.className = "heading-hint";
      hint.textContent = "标题通常用于分组、归类显示，默认展开";
      fields.appendChild(hint);
    } else if (block.type === "text") {
      textInput = document.createElement("textarea");
      textInput.className = "field";
      textInput.rows = 3;
      textInput.value = block.text;
      textInput.placeholder = "一段介绍文字，可换行";
      textInput.addEventListener("input", function () { block.text = textInput.value; saveState(); renderPreview(); });
      fields.appendChild(textInput);
    } else if (block.type === "copy") {
      titleInput = document.createElement("input");
      titleInput.className = "field title";
      titleInput.type = "text";
      titleInput.value = block.title;
      titleInput.placeholder = "说明（如：微信号）";
      titleInput.addEventListener("input", function () { block.title = titleInput.value; saveState(); renderPreview(); });
      copyInput = document.createElement("input");
      copyInput.className = "field";
      copyInput.type = "text";
      copyInput.value = block.text;
      copyInput.placeholder = "要复制的内容";
      copyInput.addEventListener("input", function () { block.text = copyInput.value; saveState(); renderPreview(); });
      fields.appendChild(titleInput);
      fields.appendChild(copyInput);
    } else if (block.type === "divider") {
      var note = document.createElement("div");
      note.className = "block-type-note";
      note.textContent = "分割线";
      fields.appendChild(note);
    } else if (block.type === "qrcode") {
      var qrTitle = document.createElement("input");
      qrTitle.className = "field title";
      qrTitle.type = "text";
      qrTitle.value = block.title || "";
      qrTitle.placeholder = "说明文字（如：扫码访问主页）";
      qrTitle.addEventListener("input", function () { block.title = qrTitle.value; saveState(); renderPreview(); });
      fields.appendChild(qrTitle);

      var qrUrl = document.createElement("input");
      qrUrl.className = "field";
      qrUrl.type = "text";
      qrUrl.value = block.text || "";
      qrUrl.placeholder = "扫码跳转的链接（留空 = 当前主页）";
      qrUrl.addEventListener("input", function () { block.text = qrUrl.value; saveState(); renderPreview(); });
      fields.appendChild(qrUrl);
    } else if (block.type === "banner") {
      var bannerFile = document.createElement("input");
      bannerFile.type = "file";
      bannerFile.accept = "image/*";
      bannerFile.hidden = true;
      var bannerRow = document.createElement("div");
      bannerRow.className = "banner-edit-row";
      var bannerBtn = document.createElement("button");
      bannerBtn.type = "button";
      bannerBtn.className = "ghost-btn banner-upload-btn";
      bannerBtn.textContent = block.image ? "更换横幅图" : "上传横幅图";
      var bannerClear = document.createElement("button");
      bannerClear.type = "button";
      bannerClear.className = "ghost-btn";
      bannerClear.textContent = "移除";
      bannerClear.hidden = !block.image;
      bannerBtn.addEventListener("click", function () { bannerFile.click(); });
      bannerClear.addEventListener("click", function () {
        block.image = ""; saveState(); renderEditor(); renderPreview();
      });
      bannerFile.addEventListener("change", function () {
        var f = bannerFile.files && bannerFile.files[0];
        if (!f) return;
        fileToBannerDataUrl(f, function (dataUrl) {
          block.image = dataUrl; saveState(); renderEditor(); renderPreview();
        });
        bannerFile.value = "";
      });
      bannerRow.appendChild(bannerBtn);
      bannerRow.appendChild(bannerClear);
      fields.appendChild(bannerRow);
      fields.appendChild(bannerFile);

      var bannerText = document.createElement("input");
      bannerText.className = "field";
      bannerText.type = "text";
      bannerText.value = block.text || "";
      bannerText.placeholder = "横幅上的文字（可选）";
      bannerText.addEventListener("input", function () { block.text = bannerText.value; saveState(); renderPreview(); });
      fields.appendChild(bannerText);
    } else {
      // link（默认）
      titleInput = document.createElement("input");
      titleInput.className = "field title";
      titleInput.type = "text";
      titleInput.value = block.title;
      titleInput.placeholder = "标题";
      titleInput.addEventListener("input", function () { block.title = titleInput.value; saveState(); renderPreview(); });
      urlInput = document.createElement("input");
      urlInput.className = "field";
      urlInput.type = "text";
      urlInput.value = block.url;
      urlInput.placeholder = "https://";
      urlInput.addEventListener("input", function () { block.url = urlInput.value; saveState(); renderPreview(); });
      fields.appendChild(titleInput);
      fields.appendChild(urlInput);

      // 自定义图标（emoji，可选）；留空则用标题首字
      var iconInput = document.createElement("input");
      iconInput.className = "field icon-field";
      iconInput.type = "text";
      iconInput.value = block.icon || "";
      iconInput.placeholder = "图标（emoji，可选，如 🎵）";
      iconInput.addEventListener("input", function () { block.icon = iconInput.value; saveState(); renderPreview(); });
      fields.appendChild(iconInput);

      // 说明简介（按需展开，已填过则保留）
      if (block.showDesc || block.desc) {
        var descInput = document.createElement("textarea");
        descInput.className = "field";
        descInput.rows = 3;
        descInput.value = block.desc || "";
        descInput.placeholder = "说明简介（显示在标题下方）";
        descInput.addEventListener("input", function () { block.desc = descInput.value; saveState(); renderPreview(); });
        fields.appendChild(descInput);
      }
      // 备注（按需展开，已填过则保留）
      if (block.showRemark || block.remark) {
        var remarkInput = document.createElement("textarea");
        remarkInput.className = "field";
        remarkInput.rows = 2;
        remarkInput.value = block.remark || "";
        remarkInput.placeholder = "备注（次要补充信息）";
        remarkInput.addEventListener("input", function () { block.remark = remarkInput.value; saveState(); renderPreview(); });
        fields.appendChild(remarkInput);
      }
    }
  }

  function toolBtn(icon, label, onClick) {
    var b = document.createElement("button");
    b.className = "tool";
    b.type = "button";
    b.textContent = icon;
    b.title = label;
    b.addEventListener("click", onClick);
    return b;
  }

  function menuItem(label, onClick) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "field-add-item";
    b.textContent = "＋ " + label;
    b.addEventListener("click", onClick);
    return b;
  }

  function copyText(text) {
    if (!text) return;
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
  }

  /* ============================================================
   * 密钥库：自己的 API 地址与 Key，只存本机 localStorage。
   * 刻意不进 config.js、不进仓库、不进导出配置——公开 Pages 上谁都看得到配置文件。
   * ============================================================ */
  var VAULT_KEY = "momo78-vault-v1";

  function vaultId(title) { return String(title || "").trim().toLowerCase(); }

  function loadVault() {
    try {
      var raw = localStorage.getItem(VAULT_KEY);
      var obj = raw ? JSON.parse(raw) : null;
      return obj && typeof obj === "object" ? obj : {};
    } catch (e) { return {}; }
  }
  var vault = loadVault();

  function saveVault() {
    try { localStorage.setItem(VAULT_KEY, JSON.stringify(vault)); } catch (e) {}
  }

  // 有内容的记录才算已填，空壳不显示标记
  function vaultOf(title) {
    var id = vaultId(title);
    if (!id) return null;
    var v = vault[id];
    if (!v) return null;
    if (!v.base && !v.key && !v.note) return null;
    return v;
  }

  function keyLines(v) {
    return String((v && v.key) || "").split(/\r?\n/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }

  var vaultSheet = document.getElementById("vault-sheet");
  var vaultSheetTitle = document.getElementById("vault-title");
  var vaultSheetSub = document.getElementById("vault-sub");
  var vaultSheetRows = document.getElementById("vault-rows");
  var vaultVisitBtn = document.getElementById("vault-visit");
  var vaultEditBtn = document.getElementById("vault-edit");
  var vaultStatsEl = document.getElementById("vault-stats");
  var vaultListEl = document.getElementById("vault-list");
  var vaultFilterInput = document.getElementById("vault-filter");
  var vaultBatchText = document.getElementById("vault-batch-text");
  var vaultImportFile = document.getElementById("vault-import-file");
  var vaultLink = null;

  function sheetRow(label, value, mono) {
    var row = document.createElement("div");
    row.className = "vault-row";
    var main = document.createElement("div");
    main.className = "vault-row-main";
    var lb = document.createElement("div");
    lb.className = "vault-row-label";
    lb.textContent = label;
    var val = document.createElement("div");
    val.className = "vault-row-value" + (mono ? " mono" : "");
    val.textContent = value;
    main.appendChild(lb);
    main.appendChild(val);
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vault-copy";
    btn.textContent = "复制";
    btn.addEventListener("click", function () {
      copyText(value);
      btn.textContent = "已复制";
      btn.classList.add("done");
      setTimeout(function () { btn.textContent = "复制"; btn.classList.remove("done"); }, 1200);
    });
    row.appendChild(main);
    row.appendChild(btn);
    return row;
  }

  function openVaultSheet(link) {
    if (!vaultSheet) return;
    vaultLink = link;
    var v = vaultOf(link.title) || {};
    vaultSheetTitle.textContent = link.title || "未命名";
    var meta = [];
    if (link.remark) meta.push(link.remark);
    if (v.note) meta.push(v.note);
    vaultSheetSub.textContent = meta.join(" · ");
    vaultSheetSub.hidden = !meta.length;

    vaultSheetRows.innerHTML = "";
    if (link.url) vaultSheetRows.appendChild(sheetRow("注册 / 官网", link.url, true));
    if (v.base) vaultSheetRows.appendChild(sheetRow("API 地址", v.base, true));
    var keys = keyLines(v);
    keys.forEach(function (k, i) {
      vaultSheetRows.appendChild(sheetRow(keys.length > 1 ? "API Key " + (i + 1) : "API Key", k, true));
    });
    if (!link.url && !v.base && !keys.length) {
      var empty = document.createElement("div");
      empty.className = "vault-empty";
      empty.textContent = "这个站还没填地址和 key。去后台「密钥」那一页补一下，填完这里就能直接复制。";
      vaultSheetRows.appendChild(empty);
    }
    if (vaultVisitBtn) vaultVisitBtn.hidden = !link.url;
    if (vaultEditBtn) vaultEditBtn.hidden = !!isShare;
    vaultSheet.hidden = false;
  }

  function activateTab(panelId) {
    var tab = document.querySelector('.topnav-tabs .tab[data-panel="' + panelId + '"]');
    if (tab) tab.click();
  }

  function goVaultFor(title) {
    if (isShare) showStudio();
    activateTab("panel-vault");
    if (vaultFilterInput) vaultFilterInput.value = title || "";
    renderVaultList();
    var first = vaultListEl && vaultListEl.firstElementChild;
    if (first && first.scrollIntoView) first.scrollIntoView({ block: "center" });
  }

  if (vaultSheet) {
    document.getElementById("vault-close").addEventListener("click", function () { vaultSheet.hidden = true; });
    vaultSheet.addEventListener("click", function (e) { if (e.target === vaultSheet) vaultSheet.hidden = true; });
    if (vaultVisitBtn) vaultVisitBtn.addEventListener("click", function () {
      if (vaultLink && vaultLink.url) window.open(vaultLink.url, "_blank");
    });
    if (vaultEditBtn) vaultEditBtn.addEventListener("click", function () {
      vaultSheet.hidden = true;
      goVaultFor(vaultLink && vaultLink.title);
    });
  }

  // ---------- 后台「密钥」面板 ----------
  function linkBlocks() {
    return state.links.filter(function (l) { return (l.type || "link") === "link"; });
  }

  function buildVaultItem(link) {
    var id = vaultId(link.title);
    var item = document.createElement("div");
    item.className = "vault-item";

    var head = document.createElement("div");
    head.className = "vault-item-head";
    var name = document.createElement("div");
    name.className = "vault-item-name";
    name.textContent = link.title || "未命名";
    var stateChip = document.createElement("span");
    stateChip.className = "vault-item-state";
    head.appendChild(name);
    head.appendChild(stateChip);
    item.appendChild(head);

    var rec = vault[id] || {};
    var fields = [
      { f: "base", ph: "API 地址，例：https://xxx.com/v1", area: false },
      { f: "key", ph: "Key（多把就换行，一行一把）", area: true },
      { f: "note", ph: "备注：余额 / 到期日 / 账号（可空）", area: false },
    ];
    var inputs = {};

    function syncChip() {
      var has = !!vaultOf(link.title);
      stateChip.textContent = has ? "已填" : "空";
      stateChip.classList.toggle("on", has);
    }

    fields.forEach(function (fd) {
      var el;
      if (fd.area) {
        el = document.createElement("textarea");
        el.rows = 2;
      } else {
        el = document.createElement("input");
        el.type = "text";
      }
      el.className = "field vault-input";
      el.placeholder = fd.ph;
      el.value = rec[fd.f] || "";
      el.addEventListener("input", function () {
        var r = vault[id] || { title: link.title };
        r.title = link.title;
        r[fd.f] = el.value;
        r.updated = Date.now();
        vault[id] = r;
        saveVault();
        syncChip();
      });
      // 打完再刷主页，避免每敲一个字就重绘整页卡片
      el.addEventListener("change", function () { renderPreview(); updateVaultStats(); });
      el.addEventListener("blur", function () { renderPreview(); updateVaultStats(); });
      inputs[fd.f] = el;
      item.appendChild(el);
    });
    syncChip();
    return item;
  }

  function updateVaultStats() {
    if (!vaultStatsEl) return;
    var links = linkBlocks();
    var filled = links.filter(function (l) { return !!vaultOf(l.title); }).length;
    var known = {};
    links.forEach(function (l) { known[vaultId(l.title)] = 1; });
    var orphan = Object.keys(vault).filter(function (id) {
      if (known[id]) return false;
      var v = vault[id];
      return v && (v.base || v.key || v.note);
    }).length;
    vaultStatsEl.textContent = "已填 " + filled + " / 共 " + links.length + " 个链接" +
      (orphan ? " · 另有 " + orphan + " 条对不上卡片的记录" : "");
  }

  function renderVaultList() {
    if (!vaultListEl) return;
    updateVaultStats();
    var q = ((vaultFilterInput && vaultFilterInput.value) || "").trim().toLowerCase();
    vaultListEl.innerHTML = "";
    var show = linkBlocks().filter(function (l) {
      return !q || String(l.title || "").toLowerCase().indexOf(q) >= 0;
    });
    if (!show.length) {
      var none = document.createElement("div");
      none.className = "vault-empty";
      none.textContent = "没有匹配的链接。";
      vaultListEl.appendChild(none);
      return;
    }
    show.forEach(function (l) { vaultListEl.appendChild(buildVaultItem(l)); });
  }

  // 一行一条：站名 | 地址 | key（分隔符可以是 | ｜ 制表符或两个以上空格）
  function parseBatch(text) {
    var out = [];
    String(text || "").split(/\r?\n/).forEach(function (line) {
      var s = line.trim();
      if (!s || s.charAt(0) === "#") return;
      var parts = s.split(/\s*[|｜]\s*|\t+|\s{2,}/).filter(function (x) { return x !== ""; });
      if (!parts.length) return;
      var title = parts[0].trim();
      var rest = parts.slice(1);
      var base = "";
      var key = "";
      if (rest.length >= 2) {
        base = rest[0];
        key = rest.slice(1).join(" | ");
      } else if (rest.length === 1) {
        if (/^https?:\/\//i.test(rest[0]) || /\.[a-z]{2,}/i.test(rest[0])) base = rest[0];
        else key = rest[0];
      }
      out.push({ title: title, base: base, key: key });
    });
    return out;
  }

  function downloadJson(filename, text) {
    try {
      var blob = new Blob([text], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 500);
    } catch (e) {
      copyText(text);
      alert("浏览器不支持直接下载，备份内容已复制到剪贴板，粘贴到文本文件里存好。");
    }
  }

  function stamp() {
    var d = new Date();
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes());
  }

  var btnVaultBatch = document.getElementById("btn-vault-batch");
  if (btnVaultBatch) btnVaultBatch.addEventListener("click", function () {
    var parsed = parseBatch(vaultBatchText && vaultBatchText.value);
    if (!parsed.length) {
      alert("没认出内容。格式是：站名 | 地址 | key，一行一个站。");
      return;
    }
    var n = 0;
    parsed.forEach(function (p) {
      var id = vaultId(p.title);
      if (!id) return;
      var rec = vault[id] || { title: p.title };
      rec.title = p.title;
      if (p.base) rec.base = p.base;
      if (p.key) rec.key = p.key;
      rec.updated = Date.now();
      vault[id] = rec;
      n++;
    });
    saveVault();
    renderVaultList();
    renderPreview();
    if (vaultBatchText) vaultBatchText.value = "";
    alert("已导入 " + n + " 条，存在本机浏览器里。");
  });

  var btnVaultExport = document.getElementById("btn-vault-export");
  if (btnVaultExport) btnVaultExport.addEventListener("click", function () {
    var out = { kind: "momo78-vault", _v: 1, exportedAt: new Date().toISOString(), items: vault };
    downloadJson("百宝箱密钥备份-" + stamp() + ".json", JSON.stringify(out, null, 2));
  });

  var btnVaultImport = document.getElementById("btn-vault-import");
  if (btnVaultImport && vaultImportFile) {
    btnVaultImport.addEventListener("click", function () { vaultImportFile.click(); });
    vaultImportFile.addEventListener("change", function () {
      var f = vaultImportFile.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var obj = JSON.parse(String(reader.result));
          var items = (obj && obj.items) || obj;
          var n = 0;
          Object.keys(items || {}).forEach(function (id) {
            var v = items[id];
            if (!v || typeof v !== "object") return;
            var rec = vault[id] || {};
            if (v.title) rec.title = v.title;
            if (v.base) rec.base = v.base;
            if (v.key) rec.key = v.key;
            if (v.note) rec.note = v.note;
            rec.updated = Date.now();
            vault[id] = rec;
            n++;
          });
          saveVault();
          renderVaultList();
          renderPreview();
          alert("已恢复 " + n + " 条记录。");
        } catch (e) {
          alert("这个文件读不出来，确认是「导出备份」存下的那份。");
        }
        vaultImportFile.value = "";
      };
      reader.readAsText(f);
    });
  }

  if (vaultFilterInput) vaultFilterInput.addEventListener("input", renderVaultList);

  // 置顶项排在最前，保持其余原有相对顺序
  function pinnedFirst(blocks) {
    return blocks.slice().sort(function (a, b) { return (b.pin ? 1 : 0) - (a.pin ? 1 : 0); });
  }

  // ---------- 皮肤套用到 DOM：后台一套、主页一套 ----------
  function setThemeVars(rootEl, th, prefix) {
    if (!th) return;
    if (th.bg) rootEl.style.setProperty(prefix + "bg-base", th.bg);
    rootEl.style.setProperty(prefix + "bg-gradient", th.bgGrad || "none");
    if (th.card) rootEl.style.setProperty(prefix + "bg-surface", th.card);
    if (th.field) rootEl.style.setProperty(prefix + "field", th.field);
    if (th.cardText) rootEl.style.setProperty(prefix + "text-primary", th.cardText);
    if (th.btn) rootEl.style.setProperty(prefix + "btn-bg", th.btn);
    if (th.btnText) rootEl.style.setProperty(prefix + "btn-text", th.btnText);
  }

  var studioViewEl = document.getElementById("studio-view");
  var shareViewEl = document.getElementById("share-view");
  var siteSkinHost = document.getElementById("site-skin-host");

  // 主页皮肤套在宿主上，宿主包含手机预览与分享页
  if (siteSkinHost) {
    siteSkinHost.appendChild(studioViewEl);
    siteSkinHost.appendChild(shareViewEl);
  }

  function applyStudioTheme() {
    // 后台壳子走 --studio- 前缀，不污染主页变量
    setThemeVars(document.documentElement, state.themeStudio, "--studio-");
    // 镜像到通用变量：给还没单独拆分的后台元素（链接卡片、开关、工具条、标题）兜底，
    // 避免后台换皮肤时这些元素不跟随；主页元素都有 #site-skin-host 专属规则，不受影响
    var t = state.themeStudio;
    if (t.bg) document.documentElement.style.setProperty("--bg-base", t.bg);
    document.documentElement.style.setProperty("--bg-gradient", t.bgGrad || "none");
    if (t.card) document.documentElement.style.setProperty("--bg-surface", t.card);
    if (t.field) document.documentElement.style.setProperty("--field", t.field);
    if (t.cardText) document.documentElement.style.setProperty("--text-primary", t.cardText);
    if (t.btn) document.documentElement.style.setProperty("--btn-bg", t.btn);
    if (t.btnText) document.documentElement.style.setProperty("--btn-text", t.btnText);
  }
  function applySiteTheme() {
    // 主页预览 + 对外分享页走 --site- 前缀，独立成一套；只作用于手机预览与分享页，不改后台外边边
    setThemeVars(siteSkinHost, state.themeSite, "--site-");
    // 同时镜像到根节点：速查浮层这类挂在 body 上的浮层不在 #site-skin-host 里，否则拿到默认深色
    setThemeVars(document.documentElement, state.themeSite, "--site-");
  }

  // 改动皮肤后实时重套到对应区域
  function refreshSkins() { applyStudioTheme(); applySiteTheme(); }
  function renderPreview() {
    pvName.textContent = state.profile.name || "未命名";
    pvBio.textContent = state.profile.bio || "";
    pvBio.style.display = state.profile.bio ? "" : "none";

    fillAvatar(pvAvatar, state.profile.avatar, state.profile.name);
    fillAvatar(edAvatar, state.profile.avatar, state.profile.name);
    if (edAvatarClear) edAvatarClear.hidden = !state.profile.avatar;

    var links = pinnedFirst(state.links.filter(function (l) { return l.enabled; }));
    pvLinks.innerHTML = "";
    if (!links.length) {
      pvLinks.innerHTML = '<div class="empty"><span></span><span></span><span></span></div>';
    } else {
      renderBlocks(pvLinks, links);
    }

    svName.textContent = state.profile.name || "未命名";
    svBio.textContent = state.profile.bio || "";
    svBio.style.display = state.profile.bio ? "" : "none";
    fillAvatar(svAvatar, state.profile.avatar, state.profile.name);
    svLinks.innerHTML = "";
    if (!links.length) {
      svLinks.innerHTML = '<div class="empty"><span></span><span></span><span></span></div>';
    } else {
      renderBlocks(svLinks, links);
    }
  }

  function renderBlocks(container, blocks) {
    var groupWrap = null;
    blocks.forEach(function (b) {
      if (b.type === "heading") {
        container.appendChild(buildHeading(b));
        if (b.level === "parent") {
          // 一级分类名：不建折叠组，下面的二级分组各自成组
          groupWrap = null;
        } else {
          groupWrap = document.createElement("div");
          groupWrap.className = "block-group";
          if (b.defaultCollapsed) groupWrap.classList.add("closed");
          container.appendChild(groupWrap);
        }
      } else {
        var target = groupWrap || container;
        target.appendChild(buildBlock(b));
      }
    });
  }

  function buildBlock(block) {
    if (block.type === "heading") return buildHeading(block);
    if (block.type === "divider") return buildDivider();
    if (block.type === "text") return buildText(block);
    if (block.type === "copy") return buildCopy(block);
    if (block.type === "banner") return buildBanner(block);
    if (block.type === "qrcode") return buildQrcode(block);
    return buildLink(block);
  }

  function buildHeading(block) {
    var isParent = block.level === "parent";
    var pill = document.createElement("button");
    pill.type = "button";
    pill.className = "block-heading" + (isParent ? " is-parent" : "");
    if (isParent) pill.disabled = true;

    var label = document.createElement("span");
    label.className = "block-heading-title";
    label.textContent = block.title || "分组";
    pill.appendChild(label);

    if (!isParent) {
      var chevron = document.createElement("span");
      chevron.className = "block-heading-chevron";

      function setClosed(closed) {
        pill.classList.toggle("closed", closed);
        // 收起：箭头朝上；展开：箭头朝下
        chevron.textContent = closed ? "⌃" : "⌄";
      }
      setClosed(!!block.defaultCollapsed);

      pill.appendChild(chevron);

      pill.addEventListener("click", function () {
        var wrap = pill.nextElementSibling;
        if (!wrap) return;
        var closed = wrap.classList.contains("closed");
        wrap.classList.toggle("closed", !closed);
        setClosed(!closed);
      });
    }
    return pill;
  }

  function buildDivider() {
    var d = document.createElement("div");
    d.className = "block-divider";
    return d;
  }

  function buildText(block) {
    var t = document.createElement("div");
    t.className = "block-text";
    t.textContent = block.text || "";
    return t;
  }

  function buildCopy(block) {
    var c = document.createElement("button");
    c.type = "button";
    c.className = "block-copy";
    c.addEventListener("click", function () { copyText(block.text); });
    if (block.title) {
      var label = document.createElement("div");
      label.className = "block-copy-label";
      label.textContent = block.title;
      c.appendChild(label);
    }
    var value = document.createElement("div");
    value.className = "block-copy-value";
    value.textContent = block.text || "";
    c.appendChild(value);
    var icon = document.createElement("span");
    icon.className = "block-copy-icon";
    icon.textContent = "⧉";
    c.appendChild(icon);
    return c;
  }

  function homeUrl() {
    return location.href.split("?")[0].split("#")[0];
  }

  function buildQrcode(block) {
    var box = document.createElement("div");
    box.className = "block-qrcode";
    var target = (block.text || "").trim() || homeUrl();
    if (block.title) {
      var label = document.createElement("div");
      label.className = "block-qrcode-label";
      label.textContent = block.title;
      box.appendChild(label);
    }
    var img = document.createElement("img");
    img.className = "block-qrcode-img";
    img.alt = "扫码二维码";
    try {
      if (typeof qrcode === "function") {
        var qr = qrcode(0, "M");
        qr.addData(target);
        qr.make();
        img.src = qr.createDataURL(4, 8);
      }
    } catch (e) { img.alt = "二维码生成失败"; }
    box.appendChild(img);
    return box;
  }

  function buildBanner(block) {
    var box = document.createElement("div");
    box.className = "block-banner";
    if (block.image) {
      var img = document.createElement("img");
      img.src = block.image;
      img.className = "block-banner-img";
      box.appendChild(img);
    } else {
      var ph = document.createElement("div");
      ph.className = "block-banner-placeholder";
      ph.textContent = "横幅图";
      box.appendChild(ph);
    }
    if (block.text) {
      var cap = document.createElement("div");
      cap.className = "block-banner-text";
      cap.textContent = block.text;
      box.appendChild(cap);
    }
    return box;
  }

  function buildLink(link) {
    var v = vaultOf(link.title);
    var a = document.createElement("a");
    a.className = "link-card";
    a.href = link.url || "#";
    a.rel = "noopener noreferrer";
    if (link.url) a.target = "_blank";
    // 存过地址/Key 的站：点卡片先看速查浮层（里面有「打开官网」），不直接跳走
    if (v) {
      a.classList.add("has-vault");
      a.addEventListener("click", function (e) {
        e.preventDefault();
        openVaultSheet(link);
      });
    }

    var icon = document.createElement("div");
    icon.className = "link-icon";
    icon.textContent = link.icon || (link.title || "?").trim().charAt(0).toUpperCase();

    var main = document.createElement("div");
    main.className = "link-main";
    var titleRow = document.createElement("div");
    titleRow.className = "link-title-row";
    var t = document.createElement("div");
    t.className = "link-title";
    t.textContent = link.title || "未命名";
    titleRow.appendChild(t);
    if (v) {
      var badge = document.createElement("span");
      badge.className = "link-vault-badge";
      badge.textContent = "KEY";
      titleRow.appendChild(badge);
    }
    main.appendChild(titleRow);
    if (link.desc) {
      var d = document.createElement("div");
      d.className = "link-desc";
      d.textContent = link.desc;
      main.appendChild(d);
    }
    if (link.remark) {
      var r = document.createElement("div");
      r.className = "link-remark";
      r.textContent = link.remark;
      main.appendChild(r);
    }

    var arrow = document.createElement("div");
    arrow.className = "link-arrow";
    arrow.textContent = "›";

    a.appendChild(icon);
    a.appendChild(main);
    a.appendChild(arrow);
    return a;
  }

  applyStudioTheme();
  applySiteTheme();
  applyTheme();
  renderEditor();
  renderPreview();
  renderVaultList();

  // ---------- 编辑视图 ⇄ 分享视图 切换 ----------
  // 默认进编辑台；带 ?share=1（或 #share）打开 = 对外纯展示主页
  var params = new URLSearchParams(location.search);
  var isShare = params.get("share") === "1" || location.hash === "#share";
  var backBtn = document.getElementById("btn-share-back");
  var shareTopbar = document.getElementById("share-topbar");

  function showStudio() {
    studioView.hidden = false;
    shareView.hidden = true;
    window.scrollTo(0, 0);
  }
  // external=true：对外分享链接，隐藏整排操作按钮；false：后台里点「分享主页」预览，保留返回/复制
  function showShare(external) {
    studioView.hidden = true;
    shareView.hidden = false;
    if (backBtn) backBtn.hidden = !!external;
    if (shareTopbar) shareTopbar.hidden = !!external;
    window.scrollTo(0, 0);
  }

  // 初始：分享链接（对外）纯展示并隐藏操作按钮；其余情况进编辑台
  if (isShare) showShare(true); else showStudio();

  document.getElementById("btn-share-open").addEventListener("click", function () { showShare(false); });
  if (backBtn) backBtn.addEventListener("click", showStudio);
  document.getElementById("btn-copy-link").addEventListener("click", function () {
    var publicUrl = location.origin + location.pathname + "?share=1";
    copyText(publicUrl);
    alert("链接已复制，发给别人打开就是纯展示主页。");
  });
})();
