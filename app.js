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
  function track(kind, v){
    if(!consented) return;
    if(kind==='lead'){
      if(window.fbq) fbq('track','Lead');
      if(window.gtag) gtag('event','generate_lead',{currency:'EUR',value:1});
      if(window.clarity) clarity('event','lead');
    } else if(kind==='step' && window.gtag) gtag('event','calc_step_'+v);
  }
  function loadTracking(){
    if(consented) return; consented = true;
    if(C.ga4Id){
      var s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+C.ga4Id; document.head.appendChild(s);
      window.dataLayer=window.dataLayer||[]; window.gtag=function(){dataLayer.push(arguments)}; gtag('js',new Date()); gtag('config',C.ga4Id);
    }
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
  tm.forEach(function(t){
    var f = document.createElement('figure'); f.innerHTML = '<blockquote></blockquote><figcaption></figcaption>';
    $('blockquote',f).textContent = '„' + t.text + '“'; $('figcaption',f).textContent = t.name + (t.place ? ', ' + t.place : '');
    $('#quotes').appendChild(f);
  });
  $('#quotes').hidden = !tm.length;
  $('#why').textContent = C.whyUs || '';
  $('#whysec').hidden = !(C.whyUs || tm.length);

  var sel = $('#region');
  (C.regions||[]).forEach(function(r){var o=document.createElement('option'); o.value=r.id; o.textContent=r.name; sel.appendChild(o)});

  // ---------- reklaami allikas ----------
  var qs = new URLSearchParams(location.search), src = {};
  ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid'].forEach(function(k){ if(qs.get(k)) src[k]=qs.get(k) });
  try { if(Object.keys(src).length) sessionStorage.setItem('lp_src', JSON.stringify(src)); else src = JSON.parse(sessionStorage.getItem('lp_src')||'{}') } catch(e){}
  src.referrer = document.referrer || '';
  src.leht = location.href.split('?')[0];
  var pre = (qs.get('piirkond')||'').replace(/[^a-z0-9-]/gi,'');
  if(pre && $('option[value="'+pre+'"]', sel)) sel.value = pre;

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
  sel.addEventListener('change', drawPlan);
  ['name','phone','email'].forEach(function(n){ form.elements[n].addEventListener('input', function(){ fieldErr(n, false) }) });
  form.elements.consent.addEventListener('change', function(){ $('#f-consent').classList.remove('bad') });

  // ---------- elav korteriplaan ----------
  function drawPlan(){
    var svg = $('#plansvg'); if(!svg) return;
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

  function calc(){
    var reg = (C.regions||[]).filter(function(r){return r.id===sel.value})[0] || C.regions[0];
    var raw = area() * reg.ppm * pick('era').f * pick('cond').f * pick('type').f;
    var r = function(n){return Math.round(n/1000)*1000};
    var ag = (C.agents||{})[reg.id] || (C.agents||{})['default'] || {};
    est = {low:r(raw*0.92), high:r(raw*1.08), region:reg.name, buyers:reg.buyers||0, agent:ag.name||''};
    $('#sum').textContent = pick('type').t + ', ' + (val('address') ? val('address') + ', ' : '') + reg.name + ', ' + val('area') + ' m², ' + st.rooms + ' tuba, ' + pick('cond').t.toLowerCase();
    var b = $('#buyers');
    b.hidden = !(reg.buyers > 0);
    if(reg.buyers > 0){ $('#bcount').textContent = reg.buyers; $('#btext').textContent = 'aktiivset ostjat otsib meie andmebaasis praegu kodu piirkonnas ' + reg.name + '.' }
    $('#agent').hidden = !ag.name;
    if(ag.name){
      $('#agname').textContent = ag.name; $('#agtitle').textContent = ag.title || '';
      var av = $('#agav');
      if(ag.photo){ av.style.backgroundImage = 'url("'+ag.photo+'")'; av.textContent = '' }
      else { av.style.backgroundImage = ''; av.textContent = ag.name.split(' ').map(function(w){return w[0]||''}).join('').slice(0,2).toUpperCase() }
    }
    revealPrice();
  }
  function revealPrice(){
    var el = $('#price'), pp = $('#planprice');
    pp.classList.add('on');
    var done = function(){ el.textContent = fmt(est.low) + ' – ' + fmt(est.high) + ' €' };
    if(reduce) return done();
    var t0 = null, dur = 750;
    function f(t){ if(!t0) t0 = t; var p = Math.min(1, (t-t0)/dur), e = 1 - Math.pow(1-p, 3);
      el.textContent = fmt(Math.round(est.low*e/1000)*1000) + ' – ' + fmt(Math.round(est.high*e/1000)*1000) + ' €';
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
      $('#next').textContent = n===3 ? 'Näita hinda' : n===4 ? 'Saada mulle täpne hinnang' : 'Edasi';
    }
    if(n < 4) $('#planprice').classList.remove('on');
    $('#err').textContent = '';
    if(n===4) calc();
    var h = $('.step.on h2'); if(h) h.focus({preventScroll:true});
    if(form.getBoundingClientRect().top < 0) form.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'});
    track('step', n);
  }
  $('#back').addEventListener('click', function(){ show(step-1) });

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if(step===2 && !(area() >= 10 && area() <= 2000)){ fieldErr('area', true); form.elements.area.focus(); return }
    if(step===3 && !pick('timing')){ fieldErr('timing', true); return }
    if(step<4) return show(step+1);
    var bad = [];
    if(!val('name')){ fieldErr('name', true); bad.push('name') }
    if(val('phone').replace(/\D/g,'').length < 7){ fieldErr('phone', true); bad.push('phone') }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email'))){ fieldErr('email', true); bad.push('email') }
    if(!form.elements.consent.checked){ $('#f-consent').classList.add('bad'); bad.push('consent') }
    if(bad.length){ $('#err').textContent = bad.indexOf('consent')>=0 && bad.length===1 ? 'Märgi nõusolek, et maakler saaks sinuga ühendust võtta.' : ''; form.elements[bad[0]].focus(); return }
    if(val('company')) return show(5); // spämmirobot
    var timing = pick('timing').v;
    var prio = timing==='kohe' ? 'KOHE MÜÜKI' : timing==='0-3 kuud' ? 'KUUM' : timing==='huvi' ? 'külm' : 'soe';
    var lead = {
      _subject: '[' + prio + '] Uus müüja: ' + val('name') + ', ' + est.region,
      prioriteet: prio,
      nimi: val('name'), telefon: val('phone'), email: val('email'),
      tyyp: pick('type').t, piirkond: est.region, aadress: val('address'),
      pind_m2: val('area'), tube: st.rooms, korrus: st.floor, ehitatud: pick('era').v,
      seisukord: pick('cond').t, muugiplaan: pick('timing').t, lisainfo: val('notes'),
      hinnang: fmt(est.low) + ' – ' + fmt(est.high) + ' €',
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
        $('#donetxt').textContent = (est.agent || 'Sinu piirkonna maakler') + ' võtab sinuga ühendust ' + (C.callbackPromise ? C.callbackPromise + ' jooksul' : 'peagi') + ' ja annab täpse hinnangu koos sarnaste tehingutega.';
        show(5);
        track('lead');
      })
      .catch(function(){
        $('#err').innerHTML = 'Päringut ei õnnestunud saata. Proovi uuesti või helista <a></a>.';
        var a = $('#err a'); a.href = telHref; a.textContent = C.phone;
      })
      .then(function(){ btn.disabled = false; if(step===4) btn.textContent = 'Saada mulle täpne hinnang' });
  });

  drawPlan();

  // mobiili alumine nupp peitub, kui vorm on nähtaval
  var mcta = $('#mcta');
  if(mcta && 'IntersectionObserver' in window){
    new IntersectionObserver(function(en){ mcta.classList.toggle('away', en[0].isIntersecting) }).observe(form);
  }
})();
