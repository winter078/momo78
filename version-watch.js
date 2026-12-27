/* 新版本提示：页面开着时，比对"我自己这版"和线上版本文件，不一致就弹一条"点我刷新"。
   不自动刷新、不打断浏览；同一个新版本只提醒一次。
   版本号约定：本文件 MINE_BUILD 为当前打开版本；根目录 build.txt 为线上当前发布版本。
   每次发版，三处版本号一起递增：本文件 MINE_BUILD、build.txt、index.html 里的 ?v= 串。 */
(function () {
  // 当前打开版本；与根目录 build.txt（线上发布版本）比对。
  // 发版时三处一起递增：本文件 MINE_BUILD、build.txt、index.html 里的 ?v= 串。
  var MINE_BUILD = 'sp';
  var mine = MINE_BUILD;
  var shown = false;
  var box = null;

  function makeBox() {
    if (box) return box;
    box = document.createElement('div');
    box.id = 'mz-version-toast';
    box.style.cssText = [
      'position:fixed',
      'left:0',
      'right:0',
      'margin-left:auto',
      'margin-right:auto',
      'width:fit-content',
      'bottom:calc(112px + env(safe-area-inset-bottom))',
      'z-index:2147483000',
      'display:flex',
      'align-items:center',
      'gap:8px',
      'padding:10px 16px',
      'border-radius:999px',
      'background:rgba(22,24,27,.92)',
      'color:#f2f2f4',
      'font-size:13px',
      'font-weight:500',
      'box-shadow:0 8px 26px rgba(0,0,0,.32)',
      'backdrop-filter:blur(12px)',
      '-webkit-backdrop-filter:blur(12px)',
      'white-space:nowrap',
      'cursor:pointer',
      'max-width:calc(100vw - 32px)'
    ].join(';');
    box.innerHTML = '有新版本了 <b style="font-weight:700;color:#7db8ff">· 点我刷新</b>';
    box.addEventListener('click', function () { location.reload(); });
    return box;
  }

  function show() {
    if (shown) return;
    shown = true;
    if (document.body) document.body.appendChild(makeBox());
  }

  var TOAST_KEY = 'mz_version_toast_v1';

  function seenLive() {
    try { return localStorage.getItem(TOAST_KEY) || ''; } catch (e) { return ''; }
  }
  function rememberLive(v) {
    try { localStorage.setItem(TOAST_KEY, v); } catch (e) {}
  }

  function check() {
    if (document.hidden) return;
    if (!mine) return;
    fetch('build.txt?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : null; })
      .then(function (txt) {
        if (!txt) return;
        var live = String(txt).trim();
        if (!live || live === mine) return;
        if (seenLive() === live) return;
        rememberLive(live);
        show();
      })
      .catch(function () {});
  }

  if (window.addEventListener) {
    window.addEventListener('load', function () { setTimeout(check, 1500); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  }
  setInterval(check, 60000);
})();
