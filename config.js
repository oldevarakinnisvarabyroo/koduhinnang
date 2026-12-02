/* =====================================================================
   KODUHINNANG – SEADISTUSED
   Muuda ainult seda faili. Kõik lehed loevad andmed siit.
   Tühjaks jäetud plokid (ostjad, müügid, tagasiside, maakler) peidetakse
   lehelt automaatselt – ära pane siia väljamõeldud andmeid.
   ===================================================================== */
window.LP_CONFIG = {
  // ---- Bränd ----
  brandName: 'Koduhinnang',
  domain: 'koduhinnang.ee',

  // ---- Ettevõte (andmete vastutav töötleja – peab olema õige) ----
  companyName: 'OldeVara',
  companyLegal: 'OldeVara Kinnisvarabüroo OÜ',          // täpne juriidiline nimi äriregistrist
  regCode: '17102064',
  address: 'Kadaka tee 133, 12915 Tallinn',
  phone: '+372 660 1818',
  email: 'info@koduhinnang.ee',
  dataEmail: 'info@koduhinnang.ee', // kuhu inimesed saavad andmete kustutamist küsida

  // ---- Lead'ide saatmine ----
  // Tasuta: Google Sheets skript (vt google-sheets-skript.gs) → https://script.google.com/macros/s/.../exec
  // Alternatiiv: Formspree https://formspree.io/f/XXXXXXX või Make.com / Zapier webhook
  formEndpoint: 'https://script.google.com/macros/s/AKfycbz2XX9m_J9BNzkW0jCxsl9yVphEYSZ3NzZ0y0ytd164Ebyk-eITUmVyPOJhYk-LkVqsOw/exec',

  // ---- Analüütika (laetakse alles pärast küpsiste nõusolekut) ----
  metaPixelId: '',   // nt '123456789012345'
  ga4Id: 'G-P30ZNDJXRF',
  clarityId: 'zmopbq765w',     // Microsoft Clarity projekti ID (salvestused + soojuskaardid)

  // ---- Lubadus: tagasihelistamise aeg tööajal. Tühi '' = ei näidata ----
  callbackPromise: '1 tööpäeva',

  // ---- Numbrid pealehe ülaosas. Ainult tõesed. ----
  stats: [
    { value: '100+', label: 'kodu praegu müügis' }
    // { value: '12', label: 'maaklerit' },
    // { value: '34 päeva', label: 'keskmine müügiaeg 2026' },
  ],

  // ---- "Miks Oldevara" tekst. Tühi '' = plokki ei näidata (kui ka tagasisidet pole) ----
  whyUs: 'Oldevaral on praegu müügis üle 100 kodu. Näeme iga päev, mis hinnaga ja kui kiiresti sinu piirkonnas tegelikult müüakse, ja meie andmebaasis on ostjad, kes otsivad kodu juba praegu.',

  // ---- Klientide tagasiside – ainult päris, kliendi loal. Tühi = ei näidata ----
  testimonials: [
    // { text: 'Kati müüs meie korteri 3 nädalaga ja hind oli parem, kui lootsime.', name: 'Mari', place: 'Mustamäe' },
  ],

  // ---- Hiljuti müüdud – ainult päris tehingud. Tühi = plokki ei näidata ----
  recentSales: [
    // { title: '2-toaline korter', place: 'Mustamäe', days: '18', note: 'müüdud küsitud hinnaga' },
  ],

  // ---- Maaklerid tulemuse juures. Piirkonna id → maakler; 'default' kõigile teistele.
  //      name tühi = maakleri kaarti ei näidata. photo: nt 'img/kati.jpg' (ruudukujuline) ----
  agents: {
    'default': { name: '', title: '', photo: '' }
    // 'tln-mustamae': { name: 'Kati Kask', title: 'Mustamäe ja Kristiine · 12 aastat', photo: 'img/kati.jpg' },
  },

  // ---- Piirkonnad ----
  // ppm = korteritehingute MEDIAAN €/m², Maa- ja Ruumiamet, viimased 12 kuud (11.2025–10.2026),
  //       allikas: kinnisvarakanal.ee/hinnastatistika (uuendatud 13.11.2026). Uuenda kord kvartalis.
  //       Tartu ja Pärnu: maakonna mediaan (linna eraldi numbrit allikas polnud).
  //       KONTROLLI: 'harju' ja 'muu' – Maa-ameti numbrit polnud, väärtused on ajutised hinnangud,
  //       lase maakleritel üle vaadata.
  // buyers = mitu AKTIIVSET ostjat teie CRM-is seda piirkonda otsib. 0 = rida ei näidata.
  regions: [
    { id: 'tln-kesklinn',  name: 'Tallinn, Kesklinn',              ppm: 3707, buyers: 0 },
    { id: 'tln-kristiine', name: 'Tallinn, Kristiine',             ppm: 3324, buyers: 0 },
    { id: 'tln-pirita',    name: 'Tallinn, Pirita',                ppm: 3172, buyers: 0 },
    { id: 'tln-pohja',     name: 'Tallinn, Põhja-Tallinn',         ppm: 3170, buyers: 0 },
    { id: 'tln-haabersti', name: 'Tallinn, Haabersti',             ppm: 3030, buyers: 0 },
    { id: 'tln-nomme',     name: 'Tallinn, Nõmme',                 ppm: 2745, buyers: 0 },
    { id: 'tln-mustamae',  name: 'Tallinn, Mustamäe',              ppm: 2624, buyers: 0 },
    { id: 'tln-lasna',     name: 'Tallinn, Lasnamäe',              ppm: 2483, buyers: 0 },
    { id: 'harju',         name: 'Harjumaa (väljaspool Tallinna)', ppm: 2000, buyers: 0 },  // KONTROLLI
    { id: 'tartu',         name: 'Tartu ja Tartumaa',              ppm: 2482, buyers: 0 },
    { id: 'parnu',         name: 'Pärnu ja Pärnumaa',              ppm: 1735, buyers: 0 },
    { id: 'muu',           name: 'Muu piirkond',                   ppm: 1200, buyers: 0 }   // KONTROLLI
  ]
};
