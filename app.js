/* ============================================================
 * momo78 · 编辑台逻辑
 * 左栏分面板（制作 / 外观 / 数据 / 我的），右栏手机壳实时预览。
 * 数据来自 config.js；本地改动自动存 localStorage，导出后可同步仓库。
 * ============================================================ */

(function () {
  var cfg = window.SITE_CONFIG || { profile: {}, links: [] };
  var STORAGE_KEY = "momo78-state-v1";

  // 主题预设（后续美化包可继续往里加）
  var THEMES = [
    { id: "light",  name: "浅色",   bg: "#eceef1", card: "#f7f8fa", field: "#e2e5ea", cardText: "#1c1d20", btn: "#007aff", btnText: "#ffffff" },
    { id: "blue",   name: "雾蓝",   bg: "#c3d6e8", card: "#f7f8fa", field: "#d8e4ef", cardText: "#1c2a3a", btn: "#007aff", btnText: "#ffffff" },
    { id: "ink",    name: "深灰",   bg: "#16181b", card: "#2c2c2e", field: "#3a3a3c", cardText: "#f2f2f4", btn: "#0a84ff", btnText: "#ffffff" },
  ];

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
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
        title: l.title || "",
        url: l.url || "",
        desc: l.desc || "",
        icon: l.icon || "",
        group: l.group || "",
        pin: !!l.pin,
        enabled: l.enabled !== false,
      };
    }),
  };
  if (!state.themeStudio) state.themeStudio = Object.assign(defaultTheme(), legacyTheme);
  if (!state.themeSite) state.themeSite = Object.assign(defaultTheme(), legacyTheme);

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  // ---------- DOM 引用 ----------
  var edName = document.getElementById("ed-name");
  var edBio = document.getElementById("ed-bio");
  var edAvatar = document.getElementById("ed-avatar");
  var linkList = document.getElementById("link-list");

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

  document.getElementById("btn-add-link").addEventListener("click", function () {
    state.links.push({ title: "新链接", url: "", desc: "", icon: "", group: "", pin: false, enabled: true });
    saveState(); renderEditor(); renderPreview();
  });

  // 空列表提示：插在添加链接按钮下方，仅无链接时显示
  var emptyHint = document.createElement("div");
  emptyHint.className = "empty-hint";
  emptyHint.textContent = "点上面「＋ 添加链接」，把你的入口一条条加进来";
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
      applyTheme();
    });
  });
  syncSkinTabs();

  THEMES.forEach(function (t) {
    var chip = document.createElement("button");
    chip.type = "button";
    chip.className = "theme-chip";
    chip.dataset.id = t.id;
    chip.style.background = t.bg;
    chip.innerHTML =
      '<div class="bar"></div><div class="bar short"></div><div class="bar"></div>';
    chip.addEventListener("click", function () {
      var th = currentTheme();
      th.preset = t.id;
      th.bg = t.bg; th.card = t.card; th.field = t.field; th.cardText = t.cardText;
      th.btn = t.btn; th.btnText = t.btnText;
      saveState(); applyTheme(); refreshSkins(); renderPreview();
    });
    themeGrid.appendChild(chip);
  });

  function bindColor(colorEl, hexEl, key) {
    colorEl.addEventListener("input", function () {
      var th = currentTheme();
      th[key] = colorEl.value; hexEl.value = colorEl.value;
      th.preset = "custom"; saveState(); applyTheme(); refreshSkins(); renderPreview();
    });
    hexEl.addEventListener("input", function () {
      var v = hexEl.value.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(v)) {
        var th = currentTheme();
        th[key] = v; colorEl.value = v; saveState(); applyTheme(); refreshSkins(); renderPreview();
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
        title: l.title, url: l.url, desc: l.desc || "", icon: l.icon || "",
        group: l.group || "", pin: !!l.pin, enabled: l.enabled !== false,
      };
    });
    var out = { profile: state.profile, themeStudio: state.themeStudio, themeSite: state.themeSite, links: cleanLinks };
    var text = "window.SITE_CONFIG = " + JSON.stringify(out, null, 2) + ";\n";
    copyText(text);
    alert("配置已复制，把这段内容发给助手，就能同步到线上主页。");
  });

  var importFile = document.getElementById("import-file");
  document.getElementById("btn-import-config").addEventListener("click", function () { importFile.click(); });
  importFile.addEventListener("change", function () {
    var f = importFile.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var raw = String(reader.result);
        var json = raw.replace(/^\s*window\.SITE_CONFIG\s*=\s*/, "").replace(/;\s*$/, "");
        var obj = JSON.parse(json);
        if (obj.profile) state.profile = Object.assign(state.profile, obj.profile);
        if (obj.themeStudio) state.themeStudio = Object.assign(state.themeStudio, obj.themeStudio);
        if (obj.themeSite) state.themeSite = Object.assign(state.themeSite, obj.themeSite);
        else if (obj.theme) state.themeSite = Object.assign(state.themeSite, obj.theme);
        if (Array.isArray(obj.links)) state.links = obj.links;
        saveState(); applyTheme(); refreshSkins(); renderEditor(); renderPreview();
        alert("配置已导入到本机草稿。");
      } catch (e) { alert("导入失败：文件格式不对。"); }
    };
    reader.readAsText(f);
  });

  // ---------- 后台链接卡片渲染 ----------
  function renderEditor() {
    linkList.innerHTML = "";
    // 没有链接时不显示空卡片槽，只留一句淡提示
    var empty = state.links.length === 0;
    linkList.style.display = empty ? "none" : "";
    emptyHint.style.display = empty ? "" : "none";
    if (empty) return;
    state.links.forEach(function (link, i) {
      var card = document.createElement("div");
      card.className = "link-card-edit";

      var top = document.createElement("div");
      top.className = "link-edit-top";

      var handle = document.createElement("span");
      handle.className = "drag-handle";
      handle.textContent = "⠿";

      var fields = document.createElement("div");
      fields.className = "link-edit-fields";

      var titleInput = document.createElement("input");
      titleInput.className = "field title";
      titleInput.type = "text";
      titleInput.value = link.title;
      titleInput.placeholder = "标题";
      titleInput.addEventListener("input", function () { link.title = titleInput.value; saveState(); renderPreview(); });

      var urlInput = document.createElement("input");
      urlInput.className = "field";
      urlInput.type = "text";
      urlInput.value = link.url;
      urlInput.placeholder = "https://";
      urlInput.addEventListener("input", function () { link.url = urlInput.value; saveState(); renderPreview(); });

      fields.appendChild(titleInput);
      fields.appendChild(urlInput);

      var sw = document.createElement("label");
      sw.className = "switch";
      var swInput = document.createElement("input");
      swInput.type = "checkbox";
      swInput.checked = link.enabled;
      swInput.addEventListener("change", function () { link.enabled = swInput.checked; saveState(); renderPreview(); });
      var track = document.createElement("span");
      track.className = "track";
      sw.appendChild(swInput);
      sw.appendChild(track);

      top.appendChild(handle);
      top.appendChild(fields);
      top.appendChild(sw);

      var tools = document.createElement("div");
      tools.className = "link-edit-tools";

      tools.appendChild(toolBtn("🖼", "图标", function () {}));
      tools.appendChild(toolBtn("🔒", "锁定", function () {}));
      tools.appendChild(toolBtn("☆", "收藏", function () {}));
      tools.appendChild(toolBtn("↗", "访问", function () { if (link.url) window.open(link.url, "_blank"); }));
      tools.appendChild(toolBtn("⧉", "复制链接", function () { copyText(link.url); }));

      var spacer = document.createElement("span");
      spacer.className = "spacer";
      tools.appendChild(spacer);

      tools.appendChild(toolBtn("＋", "复制卡片", function () {
        state.links.splice(i + 1, 0, Object.assign({}, link));
        saveState(); renderEditor(); renderPreview();
      }));
      tools.appendChild(toolBtn("🗑", "删除", function () {
        state.links.splice(i, 1);
        saveState(); renderEditor(); renderPreview();
      }));

      card.appendChild(top);
      card.appendChild(tools);
      linkList.appendChild(card);
    });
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

  function copyText(text) {
    if (!text) return;
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
  }

  // ---------- 皮肤套用到 DOM：后台一套、主页一套 ----------
  function setThemeVars(rootEl, th, prefix) {
    if (!th) return;
    if (th.bg) rootEl.style.setProperty(prefix + "bg-base", th.bg);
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
    if (t.card) document.documentElement.style.setProperty("--bg-surface", t.card);
    if (t.field) document.documentElement.style.setProperty("--field", t.field);
    if (t.cardText) document.documentElement.style.setProperty("--text-primary", t.cardText);
    if (t.btn) document.documentElement.style.setProperty("--btn-bg", t.btn);
    if (t.btnText) document.documentElement.style.setProperty("--btn-text", t.btnText);
  }
  function applySiteTheme() {
    // 主页预览 + 对外分享页走 --site- 前缀，独立成一套
    setThemeVars(siteSkinHost, state.themeSite, "--site-");
    // body 在宿主之外（左右留白边），也要跟随主页底色，避免残留后台/深色框
    document.documentElement.style.setProperty("--site-bg-base", state.themeSite.bg || "#16181b");
    document.documentElement.style.setProperty("--site-text-primary", state.themeSite.cardText || "#f2f2f4");
  }

  // 改动皮肤后实时重套到对应区域
  function refreshSkins() { applyStudioTheme(); applySiteTheme(); }
  function renderPreview() {
    pvName.textContent = state.profile.name || "未命名";
    pvBio.textContent = state.profile.bio || "";
    pvBio.style.display = state.profile.bio ? "" : "none";

    if (state.profile.avatar) {
      pvAvatar.innerHTML = "";
      var img = document.createElement("img");
      img.src = state.profile.avatar;
      pvAvatar.appendChild(img);
    } else {
      pvAvatar.textContent = (state.profile.name || "?").trim().charAt(0).toUpperCase();
    }
    edAvatar.textContent = (state.profile.name || "?").trim().charAt(0).toUpperCase();

    var links = state.links.filter(function (l) { return l.enabled; });
    pvLinks.innerHTML = "";
    if (!links.length) {
      pvLinks.innerHTML = '<div class="empty">还没有启用的入口</div>';
    } else {
      fillLinkList(pvLinks, links);
    }

    svName.textContent = state.profile.name || "未命名";
    svBio.textContent = state.profile.bio || "";
    svBio.style.display = state.profile.bio ? "" : "none";
    if (state.profile.avatar) {
      svAvatar.innerHTML = "";
      var img2 = document.createElement("img");
      img2.src = state.profile.avatar;
      svAvatar.appendChild(img2);
    } else {
      svAvatar.textContent = (state.profile.name || "?").trim().charAt(0).toUpperCase();
    }
    svLinks.innerHTML = "";
    if (!links.length) {
      svLinks.innerHTML = '<div class="empty">还没有启用的入口</div>';
    } else {
      fillLinkList(svLinks, links);
    }
  }

  function fillLinkList(container, links) {
    links.sort(function (a, b) { return (b.pin ? 1 : 0) - (a.pin ? 1 : 0); });

    var groups = [];
    var map = {};
    links.forEach(function (l) {
      var g = l.group || "";
      if (!map[g]) { map[g] = []; groups.push(g); }
      map[g].push(l);
    });

    groups.forEach(function (g) {
      if (g) {
        var t = document.createElement("div");
        t.className = "group-title";
        t.textContent = g;
        container.appendChild(t);
      }
      var list = document.createElement("div");
      list.className = "card-list";
      map[g].forEach(function (l) { list.appendChild(buildCard(l)); });
      container.appendChild(list);
    });
  }

  function buildCard(link) {
    var a = document.createElement("a");
    a.className = "link-card";
    a.href = link.url || "#";
    a.rel = "noopener noreferrer";

    var icon = document.createElement("div");
    icon.className = "link-icon";
    icon.textContent = link.icon || (link.title || "?").trim().charAt(0).toUpperCase();

    var main = document.createElement("div");
    main.className = "link-main";
    var t = document.createElement("div");
    t.className = "link-title";
    t.textContent = link.title || "未命名";
    main.appendChild(t);
    if (link.desc) {
      var d = document.createElement("div");
      d.className = "link-desc";
      d.textContent = link.desc;
      main.appendChild(d);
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

  // ---------- 编辑视图 ⇄ 分享视图 切换 ----------
  document.getElementById("btn-share-open").addEventListener("click", function () {
    studioView.hidden = true;
    shareView.hidden = false;
    window.scrollTo(0, 0);
  });
  document.getElementById("btn-share-back").addEventListener("click", function () {
    shareView.hidden = true;
    studioView.hidden = false;
    window.scrollTo(0, 0);
  });
  document.getElementById("btn-copy-link").addEventListener("click", function () {
    var url = location.href.split("?")[0];
    copyText(url);
    alert("链接已复制，发给别人打开就是纯展示主页。");
  });
})();
