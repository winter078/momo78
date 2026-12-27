/* ============================================================
 * momo78 · 前台展示逻辑（对外分享用的手机主页）
 * 数据来自 config.js；本地浏览器里临时改的草稿不影响线上清单。
 * ============================================================ */

(function () {
  var cfg = window.SITE_CONFIG || { profile: {}, links: [] };

  var profile = cfg.profile || {};
  var nameEl = document.getElementById("profile-name");
  var bioEl = document.getElementById("profile-bio");
  var avatarEl = document.getElementById("avatar");
  var box = document.getElementById("links");

  nameEl.textContent = profile.name || "momo";
  bioEl.textContent = profile.bio || "";
  bioEl.style.display = profile.bio ? "" : "none";
  document.title = (profile.name || "momo") + " · 入口集合";

  if (profile.avatar) {
    var img = document.createElement("img");
    img.src = profile.avatar;
    avatarEl.appendChild(img);
  } else {
    avatarEl.textContent = (profile.name || "momo").trim().charAt(0).toUpperCase();
  }

  var links = (Array.isArray(cfg.links) ? cfg.links : []).filter(function (l) { return l.enabled !== false; });

  if (!links.length) {
    box.innerHTML = '<div class="empty">还没有入口</div>';
    return;
  }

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
      box.appendChild(t);
    }
    var list = document.createElement("div");
    list.className = "card-list";
    map[g].forEach(function (l) { list.appendChild(buildCard(l)); });
    box.appendChild(list);
  });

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
})();
