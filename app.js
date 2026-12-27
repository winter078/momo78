/* ============================================================
 * momo78 · 编辑台逻辑
 * 左栏编辑资料/链接，右栏手机壳实时预览。
 * 数据来自 config.js；本地改动先在内存里渲染预览，
 * 真正落库后面再走配置文件导出/保存。
 * ============================================================ */

(function () {
  var cfg = window.SITE_CONFIG || { profile: {}, links: [] };
  var STORAGE_KEY = "momo78-state-v1";

  // 先读本地已自动保存的内容；没有就用配置里的初始值
  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return null;
  }

  var saved = loadState();

  // 本地可编辑状态（自动保存到 localStorage）
  var state = saved || {
    profile: {
      name: cfg.profile?.name || "momo",
      bio: cfg.profile?.bio || "",
      avatar: cfg.profile?.avatar || "",
    },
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

  // 实时保存：任何改动立刻写进本地，刷新/关掉再开都还在
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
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

  // 分享视图元素
  var studioView = document.getElementById("studio-view");
  var shareView = document.getElementById("share-view");
  var svAvatar = document.getElementById("sv-avatar");
  var svName = document.getElementById("sv-name");
  var svBio = document.getElementById("sv-bio");
  var svLinks = document.getElementById("sv-links");

  // ---------- 资料区 ----------
  edName.value = state.profile.name;
  edBio.value = state.profile.bio;

  edName.addEventListener("input", function () {
    state.profile.name = edName.value;
    saveState();
    renderPreview();
  });
  edBio.addEventListener("input", function () {
    state.profile.bio = edBio.value;
    saveState();
    renderPreview();
  });

  document.getElementById("btn-add-link").addEventListener("click", function () {
    state.links.push({ title: "新链接", url: "", desc: "", icon: "", group: "", pin: false, enabled: true });
    saveState();
    renderEditor();
    renderPreview();
  });

  document.getElementById("btn-add-module").addEventListener("click", function () {
    // 预留「更多模块」位，后面再扩展
  });

  // 导出当前配置：生成 config.js 文本，复制下来发给助手同步进仓库
  document.getElementById("btn-export-config").addEventListener("click", function () {
    var cleanLinks = state.links.map(function (l) {
      return {
        title: l.title,
        url: l.url,
        desc: l.desc || "",
        icon: l.icon || "",
        group: l.group || "",
        pin: !!l.pin,
        enabled: l.enabled !== false,
      };
    });
    var out = {
      profile: {
        name: state.profile.name,
        bio: state.profile.bio,
        avatar: state.profile.avatar || "",
      },
      links: cleanLinks,
    };
    var text = "window.SITE_CONFIG = " + JSON.stringify(out, null, 2) + ";\n";
    copyText(text);
    alert("配置已复制，把这段内容发给助手，就能同步到线上主页。");
  });

  // ---------- 后台链接卡片渲染 ----------
  function renderEditor() {
    linkList.innerHTML = "";
    state.links.forEach(function (link, i) {
      var card = document.createElement("div");
      card.className = "link-card-edit";

      // 顶部：拖拽柄 + 输入 + 开关
      var top = document.createElement("div");
      top.className = "link-edit-top";

      var handle = document.createElement("span");
      handle.className = "drag-handle";
      handle.textContent = "⠿";

      var fields = document.createElement("div");
      fields.className = "link-edit-fields";

      var titleInput = document.createElement("input");
      titleInput.className = "title";
      titleInput.type = "text";
      titleInput.value = link.title;
      titleInput.placeholder = "标题";
      titleInput.addEventListener("input", function () { link.title = titleInput.value; saveState(); renderPreview(); });

      var urlInput = document.createElement("input");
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

      // 底部工具条：图标 / 锁 / 收藏 / 复制 / 右移 / 删除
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

  // ---------- 右侧手机预览渲染 ----------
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

    // 同步分享展示页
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

  // 置顶排序 + 分组，填进给定容器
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
    // 线上正式地址；本地打开时复制当前地址
    var url = location.href.split("?")[0];
    copyText(url);
    alert("链接已复制，发给别人打开就是纯展示主页。");
  });
})();
