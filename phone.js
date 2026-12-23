/* 전화번호 한 곳에서 바꾸기.
   관리자 페이지 「전화번호」 칸에서 고친 번호(em_cms.phone)를 모든 페이지에 넣는다.
   BASE 는 페이지 파일들에 적혀 있는 번호다. 파일의 번호를 직접 바꾸면 여기도 똑같이 바꿔야 한다. */
(function(){
  var BASE = '010-4938-0323';

  /* 점·빈칸이 섞여 있어도 하이픈 모양으로 맞춘다. 번호가 아니면 빈 글자를 돌려준다. */
  function format(v){
    var d = String(v == null ? '' : v).trim();
    if (!/^[0-9+().\-\s]+$/.test(d)) return '';
    d = d.replace(/[^0-9+]/g, '').replace(/^\+82/, '0').replace(/^00/, '0');
    var m = d.match(/^(010)(\d{4})(\d{4})$/) || d.match(/^(050\d)(\d{4})(\d{4})$/) ||
            d.match(/^(02)(\d{3,4})(\d{4})$/) || d.match(/^(070|080|0[3-6][1-5])(\d{3,4})(\d{4})$/) ||
            d.match(/^(1[5-9]\d\d)(\d{4})$/);
    return m ? m.slice(1).join('-') : '';
  }
  function digits(t){ return t.replace(/-/g, ''); }
  function intl(t){ return '+82-' + t.replace(/^0/, ''); }

  /* 고치는 중인 번호(이 브라우저) → 웹에 반영된 번호 → 파일에 적힌 번호 순서로 쓴다. */
  function current(){
    var mine = {}, pub = ((window.EM_PUBLISHED || {}).data || {}).em_cms || {};
    try { mine = JSON.parse(localStorage.getItem('em_cms') || '{}') || {}; } catch(e) {}
    return format(mine.phone) || format(pub.phone) || BASE;
  }
  var now = current();
  window.EM_PHONE = { base: BASE, text: now, digits: digits(now), format: format };
  if (now === BASE) return;

  var PAIRS = [[intl(BASE), intl(now)], [BASE, now], [digits(BASE), digits(now)]];
  function swap(s){
    PAIRS.forEach(function(p){ if (s.indexOf(p[0]) >= 0) s = s.split(p[0]).join(p[1]); });
    return s;
  }
  function fixText(n){
    var tag = n.parentNode && n.parentNode.nodeName;
    if (tag === 'STYLE' || (tag === 'SCRIPT' && n.parentNode.type !== 'application/ld+json')) return;
    var v = swap(n.data); if (v !== n.data) n.data = v;
  }
  function fixAttr(el){
    ['href', 'aria-label', 'title'].forEach(function(a){
      var o = el.getAttribute && el.getAttribute(a); if (!o) return;
      var v = swap(o); if (v !== o) el.setAttribute(a, v);
    });
  }
  function fix(root){
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1) return;
    fixAttr(root);
    var w = document.createTreeWalker(root, 5), n;      /* 5 = 태그 + 글자 */
    while ((n = w.nextNode())) { if (n.nodeType === 3) fixText(n); else fixAttr(n); }
  }
  /* 화면이 그려지는 동안 바로바로 바꿔서, 옛 번호가 잠깐 보이는 일이 없게 한다. */
  fix(document.documentElement);
  var ob = new MutationObserver(function(list){
    list.forEach(function(m){
      if (m.type === 'characterData') fixText(m.target);
      else Array.prototype.forEach.call(m.addedNodes, fix);
    });
  });
  ob.observe(document.documentElement, { childList:true, subtree:true, characterData:true });
  window.addEventListener('load', function(){ fix(document.documentElement); ob.disconnect(); });
})();
