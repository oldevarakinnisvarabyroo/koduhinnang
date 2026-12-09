(function(){
  var C = window.LP_CONFIG || {};
  var $ = function(s,r){return (r||document).querySelector(s)};
  var $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var setText = function(sel, t){ $$(sel).forEach(function(e){ e.textContent = t || '' }) };
  var telHref = 'tel:' + (C.phone||'').replace(/\s/g,'');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- ühised väljad (kõik lehed) ----------
  setText('.brandname', C.brandName);
  setText('.company', C.companyName);
  setText('.legal', C.companyLegal);
  setText('.reg', C.regCode);
  setText('.addr', C.address);
  setText('.cb', C.callbackPromise);
  $$('.tel').forEach(function(e){ e.textContent = C.phone; e.href = telHref });
  $$('.mail').forEach(function(e){ e.textContent = C.email; e.href = 'mailto:' + C.email });
  $$('.dmail').forEach(function(e){ e.textContent = C.dataEmail; e.href = 'mailto:' + C.dataEmail });
  if(!C.callbackPromise) $$('.cbrow').forEach(function(e){ e.hidden = true });

  // ---------- küpsised ja analüütika ----------
  var consented = false;
  // GA4 töötab Google'i nõusolekurežiimis (Consent Mode v2): ilma nõusolekuta saadab ainult küpsisevabu anonüümseid signaale
  function track(kind, v){
    if(kind==='lead'){
      if(window.gtag) gtag('event','generate_lead',{currency:'EUR',value:1});
      if(consented && window.fbq) fbq('track','Lead');
      if(consented && window.clarity) clarity('event','lead');
    } else if(kind==='step' && window.gtag) gtag('event','calc_step_'+v);
    else if(kind==='offer' && window.gtag) gtag('event','calc_offer_switch');
  }
  var savedChoice = null;
  try { savedChoice = localStorage.getItem('lp_cookie') } catch(e){}
  if(C.ga4Id){
    window.dataLayer=window.dataLayer||[]; window.gtag=function(){dataLayer.push(arguments)};
    var G = savedChoice==='yes' ? 'granted' : 'denied';
    gtag('consent','default',{ad_storage:G, analytics_storage:G, ad_user_data:G, ad_personalization:G, wait_for_update:500});
    gtag('set','ads_data_redaction',true);
    var gs=document.createElement('script'); gs.async=true; gs.src='https://www.googletagmanager.com/gtag/js?id='+C.ga4Id; document.head.appendChild(gs);
    gtag('js',new Date()); gtag('config',C.ga4Id);
  }
  function loadTracking(){
    if(consented) return; consented = true;
    if(window.gtag) gtag('consent','update',{ad_storage:'granted', analytics_storage:'granted', ad_user_data:'granted', ad_personalization:'granted'});
    if(C.metaPixelId){
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('init',C.metaPixelId); fbq('track','PageView');
    }
    if(C.clarityId){
      (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,'clarity','script',C.clarityId);
    }
  }
  var cookie = $('#cookie'), saved = null;
  try { saved = localStorage.getItem('lp_cookie') } catch(e){}
  if(cookie){
    if(saved==='yes') loadTracking();
    else if(!saved && (C.ga4Id || C.metaPixelId || C.clarityId)) cookie.style.display='block';
    $('#cyes').onclick = function(){ try{localStorage.setItem('lp_cookie','yes')}catch(e){} cookie.style.display='none'; loadTracking() };
    $('#cno').onclick = function(){ try{localStorage.setItem('lp_cookie','no')}catch(e){} cookie.style.display='none' };
  }
  $$('#cookieopen').forEach(function(a){ a.onclick = function(e){ e.preventDefault(); if(cookie) cookie.style.display='block' } });

  var form = $('#hinda');
  if(!form) return; // allpool ainult pealeht

  // ---------- sisu konfist ----------
  var stats = $('#stats');
  (C.stats||[]).forEach(function(s){ var d=document.createElement('div'); d.innerHTML='<b></b><span></span>'; $('b',d).textContent=s.value; $('span',d).textContent=s.label; stats.appendChild(d) });
  if(!(C.stats||[]).length) stats.parentNode.hidden = true;

  var sales = C.recentSales||[];
  sales.forEach(function(s){
    var d = document.createElement('div'); d.className = 'sale';
    d.innerHTML = '<div class="d"></div><h3></h3><p class="pl"></p>';
    $('.d',d).textContent = s.days + ' päevaga'; $('h3',d).textContent = s.title;
    $('.pl',d).textContent = s.place + (s.note ? ', ' + s.note : '');
    $('#sales').appendChild(d);
  });
  $('#salesec').hidden = !sales.length;

  var tm = C.testimonials||[];
  // Tagasiside: 2 korraga, vahetuvad iga 8 s järel (peatub hiirega peale minnes; vähendatud liikumise korral ei vaheta)
  var qbox = $('#quotes'), qPer = 2, qPage = 0, qTimer = null;
  function qRender(){
    qbox.innerHTML = '';
    for(var i = 0; i < Math.min(qPer, tm.length); i++){
      var t = tm[(qPage * qPer + i) % tm.length];
      var f = document.createElement('figure'); f.innerHTML = '<blockquote></blockquote><figcaption></figcaption>';
      $('blockquote',f).textContent = '„' + t.text + '“'; $('figcaption',f).textContent = [t.name, t.place].filter(Boolean).join(', ');
      qbox.appendChild(f);
    }
    $$('#qdots button').forEach(function(b, i){ b.setAttribute('aria-current', i === qPage ? 'true' : 'false') });
  }
  var qPages = Math.ceil(tm.length / qPer);
  if(qPages > 1){
    var dots = document.createElement('div'); dots.id = 'qdots'; dots.className = 'qdots'; dots.setAttribute('aria-label', 'Tagasiside lehed');
    for(var p = 0; p < qPages; p++){ (function(p){ var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Näita tagasisidet ' + (p+1)); b.addEventListener('click', function(){ qPage = p; qRender(); qStart() }); dots.appendChild(b) })(p) }
    qbox.parentNode.insertBefore(dots, qbox.nextSibling);
  }
  function qStart(){
    clearInterval(qTimer);
    if(qPages < 2 || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    qTimer = setInterval(function(){ qPage = (qPage + 1) % qPages; qbox.classList.add('qfade'); setTimeout(function(){ qRender(); qbox.classList.remove('qfade') }, 250) }, 8000);
  }
  qbox.addEventListener('mouseenter', function(){ clearInterval(qTimer) });
  qbox.addEventListener('mouseleave', qStart);
  qRender(); qStart();
  $('#quotes').hidden = !tm.length;
  $('#quotesh').hidden = !tm.length;
  if(tm.length && C.testimonialsSource){ $('#qsrc').hidden = false; $('#qsrcl').href = C.testimonialsSource }
  var team = C.team || [];
  team.forEach(function(m){
    var li = document.createElement('li');
    li.innerHTML = '<img alt="" loading="lazy" width="64" height="64"><b></b><span></span>';
    $('img', li).src = m.photo; $('img', li).alt = m.name; $('b', li).textContent = m.name; $('span', li).textContent = m.title || '';
    $('#teamlist').appendChild(li);
  });
  if(team.length){ $('#team').hidden = false; if(C.teamLink) $('#teammore').href = C.teamLink; else $('#teammore').hidden = true }
  $('#why').textContent = C.whyUs || '';
  $('#whysec').hidden = !(C.whyUs || tm.length || (C.team||[]).length);

  // ---------- piirkonnad (EHAK koodid) ----------
  var AR = {}, AL = (C.areas||[]).map(function(a){ var o = {c:a[0], n:a[1], l:a[2], mk:a[3], p:a[4], f:a[5], h:a[6], k:a[7]}; AR[o.c] = o; return o });
  function areaName(a){
    if(!a) return '';
    if(a.l==='lo' || a.l==='as'){ var up = AR[a.p]; return (up ? up.n.replace(/ linn$/,'') : '') + ', ' + a.n }
    return a.n;
  }
  function chain(a){ var c = []; while(a){ c.push(a); a = a.p ? AR[a.p] : (a.l!=='mk' ? AR[a.mk] : null) } return c }
  function ppm(a, type, as){
    var ch = chain(a), flat = 0, house = 0;
    ch.some(function(x){ if(x.f && x.k >= 15){ flat = x.f; return true } });
    ch.some(function(x){ if(x.h){ house = x.h; return true } });
    if(!flat) flat = house / 0.8 || 1500;
    if(!house) house = flat * 0.8;
    // asula / asumi tase: väikese tehingute arvu korral segame valla hinnaga
    var mix = function(own, base, k0){ return own ? (own[0]*own[1] + base*k0) / (own[1] + k0) : base };
    if(as){ flat = mix(as[2], flat, 10); house = mix(as[3], house, 5) }
    return type==='korter' ? flat : type==='eramaja' ? house : (flat + house) / 2;
  }
  var ASU = C.asulad || {};
  function asulaFor(x){
    var e = ('0000' + String(x.ehak||'')).slice(-4), ov = ('0000' + String(x.ehakov||'')).slice(-4);
    if(ov === '0784' && x.asum){
      var nm = String(x.asum).replace(/ asum$/,'').trim();
      for(var k in ASU){ if(k.charAt(0)==='A' && ASU[k][0]===nm) return k }
    }
    return ASU[e] ? e : '';
  }
  function landPpm(a, as){
    var L = C.land || {}, v = 0;
    chain(a).some(function(x){ var d = L[x.c]; if(d && d[0] && d[1] >= 10){ v = d[0]; return true } });
    v = v || 5;
    if(as && as[4]) v = (as[4][0]*as[4][1] + v*6) / (as[4][1] + 6);
    return v;
  }
  function isLand(){ var t = pick('type'); return !!t && t.v === 'krunt' }
  function typeUI(){
    var land = isLand();
    $$('.notland').forEach(function(e){ e.hidden = land });
    $$('.landonly').forEach(function(e){ e.hidden = !land });
    $('#l-area').textContent = land ? 'Krundi pind' : 'Üldpind';
    $('#e-area').textContent = land ? 'Sisesta krundi pind ruutmeetrites, näiteks 1500.' : 'Sisesta üldpind ruutmeetrites, näiteks 55.';
    $('#h-cond').textContent = land ? 'Krundi andmed' : 'Mis seisukorras see on?';
    var f = form.elements.area, v = area();
    if(land && v < 200) f.value = '1500';
    if(!land && v > 1000) f.value = '55';
  }
  var sel = $('#region');
  (function(){
    var ph = document.createElement('option'); ph.value = ''; ph.textContent = 'Vali piirkond'; sel.appendChild(ph);
    AL.filter(function(a){ return a.l==='mk' }).forEach(function(m){
      var g = document.createElement('optgroup'); g.label = m.n;
      AL.filter(function(a){ return a.mk===m.c && (a.l==='ov' || a.l==='lo') }).forEach(function(a){
        if(AL.some(function(x){ return x.p===a.c && x.l==='lo' })) return; // Tallinn / Kohtla-Järve: näita linnaosi
        var o = document.createElement('option'); o.value = a.c; o.textContent = areaName(a); g.appendChild(o);
      });
      var o = document.createElement('option'); o.value = m.c; o.textContent = m.n + ', muu koht'; g.appendChild(o);
      sel.appendChild(g);
    });
  })();
  var hint = $('#addrhint');
  function setArea(code, viaAddr, asu){
    var a = AR[code]; if(!a) return;
    if(asu && ASU[asu]) sel.dataset.asula = asu; else delete sel.dataset.asula;
    var ov = a.l==='as' ? a.p : a.c;
    sel.value = $('option[value="'+ov+'"]', sel) ? ov : a.mk;
    sel.dataset.exact = code;
    fieldErr('address', false);
    var an = asu && ASU[asu] ? ASU[asu][0] + ' (' + areaName(a) + ')' : areaName(a);
    hint.textContent = viaAddr ? 'Piirkond: ' + an + '. Arvutame sealsete päris tehinguhindade järgi.' : '';
    drawPlan();
  }

  // ---------- reklaami allikas ----------
  var qs = new URLSearchParams(location.search), src = {};
  ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid'].forEach(function(k){ if(qs.get(k)) src[k]=qs.get(k) });
  try { if(Object.keys(src).length) sessionStorage.setItem('lp_src', JSON.stringify(src)); else src = JSON.parse(sessionStorage.getItem('lp_src')||'{}') } catch(e){}
  src.referrer = document.referrer || '';
  src.leht = location.href.split('?')[0];
  var legacy = {'tln-kesklinn':'0298','tln-kristiine':'0339','tln-pirita':'0596','tln-pohja':'0614','tln-haabersti':'0176','tln-nomme':'0524','tln-mustamae':'0482','tln-lasna':'0387','harju':'0037','tartu':'0793','parnu':'0624'};
  var pre = (qs.get('piirkond')||'').replace(/[^a-z0-9-]/gi,'');
  pre = legacy[pre] || pre;

  // ---------- aadressiotsing (Maa- ja Ruumiamet In-ADS, tasuta) ----------
  var addr = $('#addr'), acl = $('#acl'), acRes = [], acIdx = -1, acT = null, acN = 0;
  var regToggle = $('#regtoggle'), regWrap = $('#regwrap');
  function showRegion(on){ regWrap.hidden = !on; regToggle.setAttribute('aria-expanded', on ? 'true' : 'false'); regToggle.hidden = on }
  regToggle.addEventListener('click', function(){ showRegion(true); sel.focus() });
  function pad(x){ return ('0000' + String(x||'')).slice(-4) }
  function acClose(){ acl.hidden = true; addr.setAttribute('aria-expanded','false'); addr.removeAttribute('aria-activedescendant'); acIdx = -1 }
  function acRender(){
    acl.innerHTML = '';
    acRes.forEach(function(r, i){
      var li = document.createElement('li'); li.id = 'aco'+i; li.setAttribute('role','option'); li.setAttribute('aria-selected', i===acIdx ? 'true' : 'false');
      var b = document.createElement('b'); b.textContent = r.t; var sp = document.createElement('span'); sp.textContent = r.s;
      li.appendChild(b); li.appendChild(sp);
      li.addEventListener('mousedown', function(e){ e.preventDefault(); acPick(i) });
      acl.appendChild(li);
    });
    acl.hidden = !acRes.length; addr.setAttribute('aria-expanded', acRes.length ? 'true' : 'false');
    if(acIdx >= 0){ addr.setAttribute('aria-activedescendant', 'aco'+acIdx); acl.children[acIdx].scrollIntoView({block:'nearest'}) }
    else addr.removeAttribute('aria-activedescendant');
  }
  function matchArea(x){
    var ov = pad(x.ehakov), ehak = pad(x.ehak), mk = pad(x.ehakmk);
    if(AR[ehak] && AR[ehak].l==='lo') return ehak;
    if(x.asum && (ov==='0793' || ov==='0624')){
      var lo = String(x.asum).split(',')[0].replace(/ linnaosa$/,'').trim();
      var hit = AL.filter(function(a){ return a.l==='as' && a.p===ov && a.n===lo })[0];
      if(hit) return hit.c;
    }
    if(AR[ov]) return ov;
    return AR[mk] ? mk : '';
  }
  function acSearch(q){
    var n = ++acN;
    fetch('https://inaadress.maaamet.ee/inaadress/gazetteer?results=8&address=' + encodeURIComponent(q))
      .then(function(r){ return r.json() })
      .then(function(j){
        if(n !== acN) return;
        var seen = {};
        acRes = (j.addresses||[]).filter(function(x){ var k = x.pikkaadress; if(!k || seen[k]) return false; seen[k] = 1; return true }).slice(0,6).map(function(x){
          var place = x.asustusyksus && x.asustusyksus !== x.omavalitsus ? x.asustusyksus + ', ' + x.omavalitsus : (x.omavalitsus || x.maakond || '');
          return { t: x.aadresstekst || x.pikkaadress, s: place, code: matchArea(x), asu: asulaFor(x), full: x.ipikkaadress || x.pikkaadress };
        });
        acIdx = -1; acRender();
      })
      .catch(function(){ if(n === acN){ acRes = []; acClose(); showRegion(true) } });
  }
  function acPick(i){
    var r = acRes[i]; if(!r) return;
    addr.value = r.full;
    acClose();
    if(r.code) setArea(r.code, true, r.asu); else showRegion(true);
  }
  addr.addEventListener('input', function(){
    delete sel.dataset.exact; delete sel.dataset.asula; hint.textContent = '';
    if(regWrap.hidden) sel.value = '';
    clearTimeout(acT);
    var q = addr.value.trim();
    if(q.length < 3){ acRes = []; acClose(); return }
    acT = setTimeout(function(){ acSearch(q) }, 220);
  });
  addr.addEventListener('keydown', function(e){
    if(acl.hidden || !acRes.length) return;
    if(e.key==='ArrowDown'){ e.preventDefault(); acIdx = (acIdx + 1) % acRes.length; acRender() }
    else if(e.key==='ArrowUp'){ e.preventDefault(); acIdx = (acIdx - 1 + acRes.length) % acRes.length; acRender() }
    else if(e.key==='Enter'){ e.preventDefault(); acPick(acIdx < 0 ? 0 : acIdx) }
    else if(e.key==='Escape'){ acClose() }
  });
  addr.addEventListener('blur', function(){ setTimeout(acClose, 150) });

  // ---------- olek ----------
  var st = { rooms: 2, floor: 3 };
  var step = 1, labels = ['Asukoht','Suurus','Seisukord','Sinu hinnang'], est = {};
  function val(n){ return (form.elements[n].value||'').trim() }
  function area(){ return parseFloat(val('area').replace(',','.')) || 0 }
  function pick(name){ var b = $('[data-group="'+name+'"] [aria-pressed="true"]'); return b ? {v:b.dataset.v, f:parseFloat(b.dataset.f||'1'), t:(b.querySelector('strong')||b).textContent.trim()} : null }
  var fmt = function(n){ return Math.round(n).toLocaleString('et-EE') };

  // nupugrupid
  $$('[data-group]').forEach(function(g){
    g.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return;
      $$('button', g).forEach(function(x){ x.setAttribute('aria-pressed', x===b ? 'true' : 'false') });
      if(g.dataset.group==='timing') fieldErr('timing', false);
      if(g.dataset.group==='type'){ typeUI(); fieldErr('area', false) }
      drawPlan();
    });
  });
  // +/- nupud
  $$('[data-stepper]').forEach(function(s){
    var k = s.dataset.stepper, min = +s.dataset.min, max = +s.dataset.max, out = $('output', s), bs = $$('button', s);
    function set(v){ st[k] = Math.max(min, Math.min(max, v)); out.textContent = k==='floor' && st[k]===0 ? 'kelder' : st[k]; bs[0].disabled = st[k]<=min; bs[1].disabled = st[k]>=max; drawPlan() }
    bs[0].onclick = function(){ set(st[k]-1) }; bs[1].onclick = function(){ set(st[k]+1) };
    set(st[k]);
  });
  form.elements.area.addEventListener('input', function(){ fieldErr('area', false); drawPlan() });
  sel.addEventListener('change', function(){ delete sel.dataset.exact; delete sel.dataset.asula; hint.textContent = ''; if(sel.value) fieldErr('address', false); drawPlan() });
  var preT = (qs.get('tyyp')||'').replace(/[^a-z]/g,'');
  if(preT){ var tb = $('[data-group="type"] [data-v="'+preT+'"]'); if(tb) tb.click() }
  var preA = (qs.get('asula')||'').replace(/[^A-Za-z0-9]/g,'');
  if(preA && ASU[preA] && AR[ASU[preA][1]]){ setArea(ASU[preA][1], false, preA); hint.textContent = 'Piirkond: ' + ASU[preA][0] + ' (' + areaName(AR[ASU[preA][1]]) + '). Sisesta aadress täpsema tulemuse jaoks.' }
  else if(pre && AR[pre]){ setArea(pre, false); showRegion(true) }
  else if(C.defaultArea && AR[C.defaultArea]) setArea(C.defaultArea, false);
  ['name','phone','email'].forEach(function(n){ form.elements[n].addEventListener('input', function(){ fieldErr(n, false) }) });
  form.elements.consent.addEventListener('change', function(){ $('#f-consent').classList.remove('bad') });

  // ---------- elav korteriplaan ----------
  function drawPlan(){
    var svg = $('#plansvg'); if(!svg) return;
    if(isLand()) return drawLand(svg);
    var a = Math.max(15, Math.min(area() || 55, 400));
    var n = Math.max(1, Math.min(st.rooms, 6));
    var W = Math.max(230, Math.min(460, Math.sqrt(a) * 44));
    var H = Math.max(104, Math.min(168, W * 0.4));
    var x0 = (520 - W)/2, y0 = (212 - H)/2 - 4;
    var hb = H * 0.34, ht = H - hb, bathW = Math.max(56, W * 0.2);
    var B = '#1D3B8F', o = [];
    var weights = [1.7]; for(var i=1;i<n;i++) weights.push(1);
    var tot = weights.reduce(function(s,v){return s+v},0), x = x0;
    var lbl = function(cx, cy, t, sub, cw){
      if(cw < 52) return;
      o.push('<text x="'+cx+'" y="'+(sub && cw>=64 ? cy-2 : cy+4)+'" text-anchor="middle" font-family="Public Sans,sans-serif" font-size="12.5" font-weight="600" fill="'+B+'">'+t+'</text>');
      if(sub && cw >= 64) o.push('<text x="'+cx+'" y="'+(cy+14)+'" text-anchor="middle" font-family="Public Sans,sans-serif" font-size="11.5" fill="#4A5568">'+sub+'</text>');
    };
    // toad ülemises reas
    weights.forEach(function(w, i){
      var cw = W * w / tot, cx = x + cw/2;
      if(i>0) o.push('<line x1="'+x+'" y1="'+y0+'" x2="'+x+'" y2="'+(y0+ht)+'" stroke="'+B+'" stroke-width="2.2"/>');
      // aken
      o.push('<rect x="'+(cx-16)+'" y="'+(y0-3)+'" width="32" height="6" fill="#F3F5F9" stroke="'+B+'" stroke-width="1.2"/>');
      // sein esikusse, uksega keskel
      o.push('<line x1="'+x+'" y1="'+(y0+ht)+'" x2="'+(cx-12)+'" y2="'+(y0+ht)+'" stroke="'+B+'" stroke-width="2.2"/><line x1="'+(cx+12)+'" y1="'+(y0+ht)+'" x2="'+(x+cw)+'" y2="'+(y0+ht)+'" stroke="'+B+'" stroke-width="2.2"/>');
      o.push('<path d="M'+(cx-12)+' '+(y0+ht)+' A24 24 0 0 1 '+(cx+12)+' '+(y0+ht-21)+'" fill="none" stroke="'+B+'" stroke-width="1" opacity=".5"/>');
      lbl(cx, y0 + ht/2, i===0 ? 'Elutuba' : 'Tuba', '≈ ' + Math.round(a*0.7*w/tot) + ' m²', cw);
      x += cw;
    });
    // esik ja vannituba
    o.push('<line x1="'+(x0+W-bathW)+'" y1="'+(y0+ht)+'" x2="'+(x0+W-bathW)+'" y2="'+(y0+H-14)+'" stroke="'+B+'" stroke-width="2.2"/>');
    lbl(x0 + (W-bathW)/2, y0 + ht + hb/2, 'Esik', '', W-bathW);
    lbl(x0 + W - bathW/2, y0 + ht + hb/2, 'WC', '', bathW);
    // välisseinad, välisuks all vasakul
    o.push('<path d="M'+(x0+44)+' '+(y0+H)+' H'+(x0+W)+' V'+y0+' H'+x0+' V'+(y0+H)+' H'+(x0+14)+'" fill="none" stroke="'+B+'" stroke-width="5" stroke-linejoin="miter"/>');
    svg.innerHTML = o.join('');
    var t = pick('type');
    $('#plancap').textContent = (t ? t.t : 'Korter') + ', ' + (area() ? val('area') + ' m²' : '… m²') + ', ' + st.rooms + (st.rooms===1 ? ' tuba' : ' tuba');
  }

  function drawLand(svg){
    var B = '#1D3B8F', a = Math.max(300, Math.min(area() || 1500, 20000));
    var W = Math.max(240, Math.min(440, Math.sqrt(a) * 9)), H = Math.max(120, Math.min(176, W * 0.5));
    var x0 = (520 - W)/2, y0 = (212 - H)/2 - 4, o = [];
    o.push('<path d="M'+x0+' '+(y0+H)+' L'+(x0+W*0.08)+' '+y0+' L'+(x0+W)+' '+(y0+H*0.08)+' L'+(x0+W*0.94)+' '+(y0+H)+' Z" fill="rgba(29,59,143,.04)" stroke="'+B+'" stroke-width="3" stroke-dasharray="10 6" stroke-linejoin="round"/>');
    var bw = W*0.34, bh = H*0.36, bx = x0 + W*0.33, by = y0 + H*0.32;
    o.push('<rect x="'+bx+'" y="'+by+'" width="'+bw+'" height="'+bh+'" fill="none" stroke="'+B+'" stroke-width="1.6" stroke-dasharray="3 4"/>');
    o.push('<text x="'+(bx+bw/2)+'" y="'+(by+bh/2+4)+'" text-anchor="middle" font-family="Public Sans,sans-serif" font-size="12" fill="#4A5568">ehitusala</text>');
    [[x0,y0+H],[x0+W*0.08,y0],[x0+W,y0+H*0.08],[x0+W*0.94,y0+H]].forEach(function(p){ o.push('<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4.5" fill="#fff" stroke="'+B+'" stroke-width="2"/>') });
    svg.innerHTML = o.join('');
    $('#plancap').textContent = 'Elamukrunt, ' + (area() ? val('area') + ' m²' : '… m²');
  }

  function confInfo(a, as, type){
    var n = 0, where = '', L = C.land || {};
    var pickArea = function(test){ var r = null; chain(a).some(function(x){ if(test(x)){ r = x; return true } }); return r };
    if(type === 'krunt'){
      if(as && as[4]){ n = as[4][1]; where = as[0] }
      else { var x = pickArea(function(x){ var d = L[x.c]; return d && d[1] >= 10 }); if(x){ n = L[x.c][1]; where = areaName(x) } }
    } else if(type === 'korter'){
      if(as && as[2]){ n = as[2][1]; where = as[0] }
      else { var y = pickArea(function(x){ return x.f && x.k >= 15 }); if(y){ n = y.k; where = areaName(y) } }
    } else {
      if(as && as[3]){ n = as[3][1]; where = as[0] }
    }
    var lvl = n >= 50 ? 'hi' : n >= 15 ? 'mid' : 'lo';
    var lbl = lvl === 'hi' ? 'Hea täpsus' : lvl === 'mid' ? 'Keskmine täpsus' : 'Andmeid vähe';
    var text = n ? lbl + ': põhineb ' + n + ' tehingul (' + where + ', viimased 12 kuud).'
                 : 'Põhineb piirkonna ' + (type === 'krunt' ? 'kruntide' : 'eramute') + ' tehingutel (Maa-amet, viimased 12 kuud).';
    if(lvl === 'lo') text += ' Siin on maakleri hinnang eriti oluline.';
    return { lvl: n ? lvl : 'mid', text: text };
  }
  function eraIdx(){ var b = $('[data-group="era"] [aria-pressed="true"]'); return b ? $$('[data-group="era"] button').indexOf(b) : 1 }
  function eraF(a){
    var E = C.eraFactors, i = eraIdx(), t = pick('type').v;
    if(!E) return pick('era').f;
    var set = a && a.mk === '0037' ? E.harju : E.muu;
    if(t === 'korter') return set.korter[i];
    if(t === 'eramaja') return set.maja[i];
    return (set.korter[i] + set.maja[i]) / 2;
  }
  function calc(){
    var a = AR[sel.dataset.exact] || AR[sel.value] || AR['0037'];
    var as = ASU[sel.dataset.asula] || null;
    var regName = as ? as[0] + ', ' + areaName(a) : areaName(a);
    var land = isLand();
    var raw;
    if(land) raw = area() * landPpm(a, as);
    else {
      var tv = pick('type').v, local = ppm(a, tv, as), county = ppm(AR[a.mk] || a, tv, null);
      // ehitusaasta tegur on mõõdetud maakonna keskmise suhtes; kui kohalik hind on juba kõrgem (uuem hoonestus), mõju väiksem
      var damp = Math.min(1, county / local), ef = 1 + (eraF(a) - 1) * damp;
      raw = area() * local * ef * (eraIdx()===3 ? Math.min(1, pick('cond').f) : pick('cond').f);
    }
    var r = function(n){return Math.round(n/1000)*1000};
    var sp = land ? 0.2 : 0.08;
    var Bu = C.buyers || {}, nb = Bu[a.c] || Bu[a.p] || 0;
    var Ag = C.agents || {}, ag = Ag[a.c] || Ag[a.p] || Ag[a.mk] || Ag['default'] || {};
    var wsp = land ? 0.3 : 0.18, r5 = function(n){return Math.round(n/5000)*5000}; // avalik lai vahemik; täpne (sp) alles pärast kontakti
    est = {low:r(raw*(1-sp)), high:r(raw*(1+sp)), wlow:r5(raw*(1-wsp)), whigh:r5(raw*(1+wsp)), region:regName, buyers:nb, agent:ag.name||''};
    $('#sum').textContent = land
      ? 'Elamukrunt, ' + (val('address') || regName) + ', ' + val('area') + ' m², detailplaneering: ' + pick('dp').t.toLowerCase()
      : pick('type').t + ', ' + (val('address') || regName) + ', ' + val('area') + ' m², ' + st.rooms + ' tuba, ' + pick('cond').t.toLowerCase();
    // usaldusaste: mitu tehingut hinnangu taga on
    var ci = confInfo(a, as, land ? 'krunt' : pick('type').v), cf = $('#conf');
    if(cf){
      cf.hidden = false;
      cf.className = 'conf ' + ci.lvl;
      $('#conftext').textContent = ci.text;
    }
    est.conf = ci.text;
    var b = $('#buyers');
    b.hidden = !(nb > 0);
    if(nb > 0){ $('#bcount').textContent = nb; $('#btext').textContent = 'aktiivset ostjat otsib meie andmebaasis praegu kodu piirkonnas ' + regName + '.' }
    $('#agent').hidden = !ag.name;
    if(ag.name){
      $('#agname').textContent = ag.name; $('#agtitle').textContent = ag.title || '';
      var av = $('#agav');
      if(ag.photo){ av.style.backgroundImage = 'url("'+ag.photo+'")'; av.textContent = '' }
      else { av.style.backgroundImage = ''; av.textContent = ag.name.split(' ').map(function(w){return w[0]||''}).join('').slice(0,2).toUpperCase() }
    }
    // pakkumine müügiplaani järgi: kiirele müüjale kodukülastus, uudishimulikule hinnang e-postile
    var hot = /^(kohe|0-3 kuud)$/.test(pick('timing').v);
    if(!offerTouched) $$('[data-group="offer"] button').forEach(function(b){ b.setAttribute('aria-pressed', (b.dataset.v==='kylastus') === hot ? 'true' : 'false') });
    offerUI();
    revealPrice();
    logEstimate();
  }
  // Anonüümne hinnangu logi (ilma kontaktita) – Google Sheetsi lehele "Hinnangud"
  var loggedKeys = {};
  function logEstimate(){
    if(!C.formEndpoint || val('company')) return;
    var rec = {
      _type: 'hinnang',
      tyyp: pick('type').t, piirkond: est.region, aadress: val('address'),
      pind_m2: val('area'), tube: isLand() ? '' : st.rooms, korrus: isLand() ? '' : st.floor, ehitatud: isLand() ? '' : pick('era').v,
      seisukord: isLand() ? 'Detailplaneering: ' + pick('dp').t : pick('cond').t, muugiplaan: pick('timing').t,
      hinnang: fmt(est.low) + ' – ' + fmt(est.high) + ' €', tapsus: est.conf || '',
      utm_source: src.utm_source||'', utm_campaign: src.utm_campaign||'', gclid: src.gclid ? 'jah' : '', referrer: src.referrer
    };
    var key = [rec.tyyp, rec.aadress, rec.piirkond, rec.pind_m2, rec.ehitatud, rec.seisukord].join('|');
    if(loggedKeys[key]) return; loggedKeys[key] = 1;
    try {
      fetch(C.formEndpoint, {method:'POST', mode:'no-cors', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify(rec), keepalive:true}).catch(function(){});
    } catch(e){}
  }
  function revealPrice(){
    var el = $('#price'), pp = $('#planprice');
    pp.classList.add('on');
    var wl = est.wlow, wh = est.whigh;
    $('#wide').textContent = fmt(wl) + ' – ' + fmt(wh) + ' €';
    var done = function(){ el.textContent = fmt(wl) + ' – ' + fmt(wh) + ' €' };
    if(reduce) return done();
    var t0 = null, dur = 750;
    function f(t){ if(!t0) t0 = t; var p = Math.min(1, (t-t0)/dur), e = 1 - Math.pow(1-p, 3);
      el.textContent = fmt(Math.round(wl*e/1000)*1000) + ' – ' + fmt(Math.round(wh*e/1000)*1000) + ' €';
      if(p < 1) requestAnimationFrame(f); else done() }
    requestAnimationFrame(f);
  }

  function fieldErr(n, on){
    var f = $('#f-'+n), e = $('#e-'+n);
    if(f) f.classList.toggle('bad', on);
    if(e) e.hidden = !on;
    var inp = form.elements[n]; if(inp && inp.setAttribute) inp.setAttribute('aria-invalid', on ? 'true' : 'false');
  }

  function show(n){
    step = n;
    $$('.step').forEach(function(s){ s.classList.toggle('on', +s.dataset.step===n) });
    var done = n===5;
    $('#progw').hidden = done; $('#navw').hidden = done;
    if(!done){
      $('#stepno').textContent = 'Samm '+n+'/4'; $('#steplbl').textContent = labels[n-1];
      $$('.prog i').forEach(function(i, k){ i.classList.toggle('on', k < n) });
      $('#back').hidden = n===1;
      $('#next').textContent = n===3 ? 'Näita hinda' : n===4 ? ctaText() : 'Edasi';
    }
    if(n < 4) $('#planprice').classList.remove('on');
    $('#err').textContent = '';
    if(n===4) calc();
    var h = $('.step.on h2'); if(h) h.focus({preventScroll:true});
    if(form.getBoundingClientRect().top < 0) form.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'});
    track('step', n);
  }
  var offerTouched = false;
  function isVisit(){ var o = pick('offer'); return !o || o.v === 'kylastus' }
  function ctaText(){ return isVisit() ? 'Soovin tasuta kodukülastust' : 'Saada mulle e-postile' }
  function offerUI(){
    var v = isVisit(), land = isLand();
    $('#resh').textContent = v ? (land ? 'Saa täpne hind: maakler vaatab krundi tasuta üle' : 'Saa täpne hind: tasuta kodukülastus') : 'Saa täpne hind e-postile';
    $('#resp').textContent = v
      ? 'Maakler tuleb kohale, vaatab ' + (land ? 'krundi' : 'kodu') + ' üle ja ütleb, mis hinnaga seda müüa tasub. Aja lepime kokku sulle sobivalt. Kohustusi see ei too.'
      : 'Näitame täpset hinda kohe pärast saatmist ja saadame e-postile ka viimased müügitehingud sinu piirkonnas. Ilma kohustuseta.';
    $('#l-phone').textContent = v ? 'Telefon' : 'Telefon (valikuline)';
    $('#l-email').textContent = v ? 'E-post (valikuline)' : 'E-post';
    $('#either').hidden = true;
    var fp = $('#f-phone'), fe = $('#f-email');
    if(v) fp.parentNode.insertBefore(fp, fe); else fe.parentNode.insertBefore(fe, fp);
    if(step===4) $('#next').textContent = ctaText();
  }
  $('[data-group="offer"]').addEventListener('click', function(){ offerTouched = true; fieldErr('phone', false); fieldErr('email', false); offerUI(); track('offer') });
  $('#back').addEventListener('click', function(){ show(step-1) });
  // mõõdame, kas inimene alustab kontaktivormi täitmist
  var fstart = false;
  ['name','phone','email'].forEach(function(n){ form.elements[n].addEventListener('focus', function(){ if(!fstart && step===4){ fstart = true; if(window.gtag) gtag('event','calc_form_start') } }) });

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if(step===1 && !sel.value){ fieldErr('address', true); showRegion(true); addr.focus(); return }
    if(step===2 && !(isLand() ? (area() >= 100 && area() <= 200000) : (area() >= 10 && area() <= 2000))){ fieldErr('area', true); form.elements.area.focus(); return }
    if(step===3 && !pick('timing')){ fieldErr('timing', true); return }
    if(step<4) return show(step+1);
    var bad = [];
    if(!val('name')){ fieldErr('name', true); bad.push('name') }
    var phOk = val('phone').replace(/\D/g,'').length >= 7, emOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email'));
    var visit = isVisit();
    if((visit || val('phone')) && !phOk){ fieldErr('phone', true); bad.push('phone') }
    if((!visit || val('email')) && !emOk){ fieldErr('email', true); bad.push('email') }
    if(!form.elements.consent.checked){ $('#f-consent').classList.add('bad'); bad.push('consent') }
    if(bad.length){ $('#err').textContent = bad.indexOf('consent')>=0 && bad.length===1 ? 'Märgi nõusolek, et maakler saaks sinuga ühendust võtta.' : ''; form.elements[bad[0]].focus(); return }
    if(val('company')) return show(5); // spämmirobot
    var timing = pick('timing').v;
    var prio = timing==='kohe' ? 'KOHE MÜÜKI' : timing==='0-3 kuud' ? 'KUUM' : timing==='huvi' ? 'külm' : 'soe';
    var lead = {
      _subject: '[' + prio + '] ' + (isVisit() ? 'Kodukülastus' : 'Hinnang e-postile') + ': ' + val('name') + ', ' + est.region,
      prioriteet: prio,
      nimi: val('name'), telefon: val('phone'), email: val('email'),
      tyyp: pick('type').t, piirkond: est.region, aadress: val('address'),
      pind_m2: val('area'), tube: isLand() ? '' : st.rooms, korrus: isLand() ? '' : st.floor, ehitatud: isLand() ? '' : pick('era').v,
      seisukord: isLand() ? 'Detailplaneering: ' + pick('dp').t : pick('cond').t, muugiplaan: pick('timing').t, lisainfo: 'Soov: ' + (isVisit() ? 'TASUTA KODUKÜLASTUS' : 'täpsem hinnang e-postile') + (val('notes') ? '. ' + val('notes') : ''),
      hinnang: fmt(est.low) + ' – ' + fmt(est.high) + ' €' + (est.conf ? ' (' + est.conf + ')' : ''),
      maakler: est.agent, ostjaid_piirkonnas: est.buyers,
      noustumus: 'jah ' + new Date().toISOString(),
      utm_source: src.utm_source||'', utm_campaign: src.utm_campaign||'', utm_content: src.utm_content||'',
      gclid: src.gclid||'', fbclid: src.fbclid||'', referrer: src.referrer, leht: src.leht
    };
    var btn = $('#next'); btn.disabled = true; btn.textContent = 'Saadan…';
    // Google Apps Script ei luba tavalist JSON-päringut teiselt domeenilt, seega saadame selle lihttekstina
    var gas = /script\.google\.com/.test(C.formEndpoint||'');
    var opts = gas
      ? {method:'POST', mode:'no-cors', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify(lead)}
      : {method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'}, body:JSON.stringify(lead)};
    fetch(C.formEndpoint, opts)
      .then(function(r){ if(!gas && !r.ok) throw new Error(r.status) })
      .then(function(){
        $('#thanks').textContent = 'Aitäh, ' + val('name').split(' ')[0] + '!';
        $('#exact').textContent = fmt(est.low) + ' – ' + fmt(est.high) + ' €'; $('#doneprice').hidden = false;
        $('#donetxt').textContent = isVisit()
          ? 'Maakler võtab sinuga ühendust ' + (C.callbackPromise ? C.callbackPromise + ' jooksul' : 'peagi') + ', et kodukülastuse aeg kokku leppida.'
          : 'Saadame täpsema hinnangu sinu e-postile ' + (C.callbackPromise ? C.callbackPromise + ' jooksul' : 'peagi') + '.';
        show(5);
        track('lead');
      })
      .catch(function(){
        $('#err').innerHTML = 'Päringut ei õnnestunud saata. Proovi uuesti või helista <a></a>.';
        var a = $('#err a'); a.href = telHref; a.textContent = C.phone;
      })
      .then(function(){ btn.disabled = false; if(step===4) btn.textContent = ctaText() });
  });

  drawPlan();

  // telefonikõnede mõõtmine: iga tel:-lingi klõps
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href^="tel:"]'); if(!a) return;
    if(window.gtag) gtag('event','phone_click',{calc_step: step});
    if(consented && window.clarity) clarity('event','phone_click');
  });

  // mobiili alumine nupp peitub, kui vorm on nähtaval
  var mcta = $('#mcta');
  if(mcta && 'IntersectionObserver' in window){
    new IntersectionObserver(function(en){ mcta.classList.toggle('away', en[0].isIntersecting) }).observe(form);
  }
})();
