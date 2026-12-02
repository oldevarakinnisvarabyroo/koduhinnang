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
  // ---- Ostjad: mitu AKTIIVSET ostjat CRM-is piirkonda otsib (võti = piirkonna kood allpool). 0/puudu = ei näidata ----
  buyers: {
    // '0482': 14
  },

  agents: {
    'default': { name: '', title: '', photo: '' }
    // '0482': { name: 'Kati Kask', title: 'Mustamäe ja Kristiine · 12 aastat', photo: 'img/kati.jpg' },
  },

  // ---- Elamukrundid (hoonestamata elamumaa): Maa- ja Ruumiamet, statistika.kataster.ee, 11.2025–10.2026 ----
  // kood: [mediaan €/m², tehinguid]. Alla 10 tehingu → ülema (linn → maakond) hind.
  land: {
    '0037':[57.4,719], '0039':[3.9,27], '0045':[1.8,120], '0050':[4.4,22], '0052':[3.6,40], '0056':[6.9,63],
    '0060':[3.2,98], '0064':[5.6,19], '0068':[13.5,280], '0071':[16.0,64], '0074':[9.6,124], '0079':[49.3,382],
    '0081':[5.5,20], '0084':[1.5,58], '0087':[8.0,49], '0130':[9.2,24], '0141':[23.2,21], '0171':[15.8,17],
    '0176':[215.6,20], '0184':[21.5,15], '0191':[10.0,11], '0198':[78.6,66], '0205':[3.9,27], '0214':[5.7,29],
    '0245':[30.1,70], '0247':[7.1,8], '0250':[4.9,17], '0255':[2.7,18], '0283':[73.7,91], '0291':[31.8,38],
    '0296':[103.6,7], '0298':[672.3,6], '0305':[76.7,49], '0317':[30.3,30], '0338':[7.4,17], '0353':[9.6,28],
    '0430':[1.2,7], '0431':[30.4,100], '0432':[56.6,50], '0441':[5.7,45], '0442':[6.1,8], '0446':[95.0,16],
    '0478':[4.2,5], '0486':[2.8,7], '0502':[10.6,10], '0511':[0.5,49], '0515':[7.1,14], '0524':[216.7,9],
    '0528':[29.1,21], '0557':[6.1,8], '0567':[12.4,13], '0586':[14.2,8], '0596':[115.9,14], '0615':[3.9,6],
    '0618':[2.5,7], '0622':[8.9,12], '0624':[16.1,200], '0637':[4.3,5], '0651':[39.9,26], '0653':[93.7,97],
    '0661':[3.4,25], '0663':[2.0,13], '0668':[6.8,24], '0708':[4.5,6], '0714':[9.6,119], '0719':[124.5,38],
    '0725':[70.5,53], '0736':[0.5,7], '0784':[200.0,60], '0792':[9.0,15], '0793':[100.4,49], '0796':[39.1,108],
    '0806':[19.4,36], '0824':[8.9,6], '0834':[1.6,9], '0857':[5.3,6], '0890':[99.0,68], '0897':[1.5,26],
    '0899':[6.0,22], '0901':[3.0,11], '0903':[0.5,9], '0917':[33.7,18], '0919':[8.0,24], '0928':[1.8,11]
  },

  // ---- Hinnad: Maa- ja Ruumiameti tehingud 11.2025–10.2026 (allikas kinnisvarakanal.ee/hinnastatistika, 17.11.2026) ----
  // [kood, nimi, tase, maakond, ülem, korteri mediaan €/m², eramu mediaan €/m², korteritehinguid]
  // tase: mk = maakond, ov = vald/linn, lo = linnaosa, as = Tartu/Pärnu linnaosa. Kood = EHAK (sama mis Maa-ameti aadressiotsingus).
  // Alla 15 tehingu või tühja hinna korral võetakse ülema (linn → maakond) hind. Uuendada kord kvartalis.
  areas: [
    ['0037','Harju maakond','mk','0037',null,2887,2272,10657],
    ['0141','Anija vald','ov','0037',null,1302,1313,59],
    ['0198','Harku vald','ov','0037',null,3213,2480,238],
    ['0245','Jõelähtme vald','ov','0037',null,3014,2552,213],
    ['0296','Keila linn','ov','0037',null,2251,1697,159],
    ['0305','Kiili vald','ov','0037',null,3410,2327,147],
    ['0338','Kose vald','ov','0037',null,1290,2034,75],
    ['0353','Kuusalu vald','ov','0037',null,1064,1690,42],
    ['0424','Loksa linn','ov','0037',null,574,null,42],
    ['0431','Lääne-Harju vald','ov','0037',null,906,1541,227],
    ['0446','Maardu linn','ov','0037',null,1762,2121,226],
    ['0651','Raasiku vald','ov','0037',null,1874,1331,39],
    ['0653','Rae vald','ov','0037',null,3127,2665,502],
    ['0719','Saku vald','ov','0037',null,2700,2473,121],
    ['0725','Saue vald','ov','0037',null,2673,2185,351],
    ['0784','Tallinn','ov','0037',null,2944,2443,7955],
    ['0176','Haabersti','lo','0037','0784',3095,2481,1012],
    ['0298','Kesklinna','lo','0037','0784',3714,2663,1420],
    ['0339','Kristiine','lo','0037','0784',3283,2860,696],
    ['0387','Lasnamäe','lo','0037','0784',2493,null,1708],
    ['0482','Mustamäe','lo','0037','0784',2626,null,1346],
    ['0524','Nõmme','lo','0037','0784',2745,2406,292],
    ['0596','Pirita','lo','0037','0784',3150,2134,152],
    ['0614','Põhja-Tallinna','lo','0037','0784',3186,2447,1329],
    ['0890','Viimsi vald','ov','0037',null,3040,2345,259],
    ['0039','Hiiu maakond','mk','0039',null,884,779,39],
    ['0205','Hiiumaa vald','ov','0039',null,884,779,39],
    ['0045','Ida-Viru maakond','mk','0045',null,258,587,2114],
    ['0130','Alutaguse vald','ov','0045',null,242,406,27],
    ['0250','Jõhvi vald','ov','0045',null,432,816,230],
    ['0321','Kohtla-Järve linn','ov','0045',null,151,449,720],
    ['0120','Ahtme','lo','0045','0321',219,376,293],
    ['0265','Järve','lo','0045','0321',127,758,367],
    ['0340','Kukruse','lo','0045','0321',77,409,8],
    ['0553','Oru','lo','0045','0321',58,null,36],
    ['0747','Sompa','lo','0045','0321',46,326,20],
    ['0442','Lüganuse vald','ov','0045',null,75,393,144],
    ['0511','Narva linn','ov','0045',null,393,612,715],
    ['0515','Narva-Jõesuu linn','ov','0045',null,988,1028,48],
    ['0736','Sillamäe linn','ov','0045',null,229,null,226],
    ['0052','Järva maakond','mk','0052',null,552,538,329],
    ['0255','Järva vald','ov','0052',null,232,409,88],
    ['0567','Paide linn','ov','0052',null,854,792,152],
    ['0834','Türi vald','ov','0052',null,520,429,93],
    ['0050','Jõgeva maakond','mk','0050',null,426,398,271],
    ['0247','Jõgeva vald','ov','0050',null,448,397,150],
    ['0486','Mustvee vald','ov','0050',null,246,458,28],
    ['0618','Põltsamaa vald','ov','0050',null,490,374,91],
    ['0056','Lääne maakond','mk','0056',null,1027,1057,245],
    ['0184','Haapsalu linn','ov','0056',null,1133,1525,189],
    ['0441','Lääne-Nigula vald','ov','0056',null,378,717,56],
    ['0907','Vormsi vald','ov','0056',null,null,760,0],
    ['0060','Lääne-Viru maakond','mk','0060',null,515,609,748],
    ['0191','Haljala vald','ov','0060',null,691,1221,27],
    ['0272','Kadrina vald','ov','0060',null,639,1655,28],
    ['0663','Rakvere linn','ov','0060',null,1267,970,222],
    ['0661','Rakvere vald','ov','0060',null,440,761,53],
    ['0792','Tapa vald','ov','0060',null,379,461,161],
    ['0901','Vinni vald','ov','0060',null,498,423,63],
    ['0903','Viru-Nigula vald','ov','0060',null,198,563,111],
    ['0928','Väike-Maarja vald','ov','0060',null,202,266,77],
    ['0068','Pärnu maakond','mk','0068',null,1741,1132,1030],
    ['0214','Häädemeeste vald','ov','0068',null,608,798,16],
    ['0303','Kihnu vald','ov','0068',null,null,null,0],
    ['0430','Lääneranna vald','ov','0068',null,240,402,45],
    ['0637','Põhja-Pärnumaa vald','ov','0068',null,361,634,81],
    ['0624','Pärnu linn','ov','0068',null,2033,1464,789],
    ['AP10','Kesklinna','as','0068','0624',2303,1766,464],
    ['AP15','Lodja','as','0068','0624',null,null,0],
    ['AP08','Raeküla','as','0068','0624',null,990,1],
    ['AP04','Rääma','as','0068','0624',1825,1481,139],
    ['AP16','Tammiste','as','0068','0624',2148,null,7],
    ['AP01','Vana-Pärnu','as','0068','0624',1587,1153,9],
    ['AP02','Ülejõe','as','0068','0624',1870,1593,97],
    ['0712','Saarde vald','ov','0068',null,267,480,26],
    ['0806','Tori vald','ov','0068',null,1254,1380,77],
    ['0064','Põlva maakond','mk','0064',null,511,409,163],
    ['0284','Kanepi vald','ov','0064',null,477,443,30],
    ['0622','Põlva vald','ov','0064',null,731,452,88],
    ['0708','Räpina vald','ov','0064',null,387,362,43],
    ['0071','Rapla maakond','mk','0071',null,654,1091,272],
    ['0293','Kehtna vald','ov','0071',null,510,511,63],
    ['0317','Kohila vald','ov','0071',null,1652,1823,42],
    ['0502','Märjamaa vald','ov','0071',null,455,385,55],
    ['0668','Rapla vald','ov','0071',null,1009,1084,110],
    ['0074','Saare maakond','mk','0074',null,1366,1000,177],
    ['0478','Muhu vald','ov','0074',null,null,502,3],
    ['0689','Ruhnu vald','ov','0074',null,null,null,0],
    ['0714','Saaremaa vald','ov','0074',null,1372,1136,174],
    ['0079','Tartu maakond','mk','0079',null,2497,1615,2539],
    ['0171','Elva vald','ov','0079',null,1018,811,108],
    ['0283','Kambja vald','ov','0079',null,2653,2365,226],
    ['0291','Kastre vald','ov','0079',null,2416,2193,64],
    ['0432','Luunja vald','ov','0079',null,2557,2117,92],
    ['0528','Nõo vald','ov','0079',null,1784,1381,34],
    ['0586','Peipsiääre vald','ov','0079',null,535,389,25],
    ['0793','Tartu linn','ov','0079',null,2455,1553,1632],
    ['AT16','Annelinna','as','0079','0793',1950,null,452],
    ['AT17','Ihaste','as','0079','0793',2852,1686,15],
    ['AT15','Jaamamõisa','as','0079','0793',2386,null,90],
    ['AT08','Karlova','as','0079','0793',2821,2637,211],
    ['AT07','Kesklinna','as','0079','0793',3164,null,132],
    ['AT18','Kvissentali','as','0079','0793',2861,null,17],
    ['AT03','Maarjamõisa','as','0079','0793',null,null,0],
    ['AT12','Raadi-Kruusamäe','as','0079','0793',2365,1090,58],
    ['AT10','Ropka','as','0079','0793',1978,1680,34],
    ['AT11','Ropka tööstuse','as','0079','0793',1909,null,43],
    ['AT05','Ränilinna','as','0079','0793',3146,null,81],
    ['AT13','Supilinna','as','0079','0793',3212,null,43],
    ['AT04','Tammelinna','as','0079','0793',2700,1039,51],
    ['AT01','Tähtvere','as','0079','0793',2729,null,19],
    ['AT06','Vaksali','as','0079','0793',2723,null,43],
    ['AT09','Variku','as','0079','0793',2118,859,7],
    ['AT02','Veeriku','as','0079','0793',2213,1813,42],
    ['AT14','Ülejõe','as','0079','0793',3293,1712,239],
    ['0796','Tartu vald','ov','0079',null,2931,1779,358],
    ['0081','Valga maakond','mk','0081',null,362,454,282],
    ['0557','Otepää vald','ov','0081',null,1223,1034,39],
    ['0824','Tõrva vald','ov','0081',null,495,482,48],
    ['0857','Valga vald','ov','0081',null,307,302,197],
    ['0084','Viljandi maakond','mk','0084',null,812,569,443],
    ['0480','Mulgi vald','ov','0084',null,214,315,63],
    ['0615','Põhja-Sakala vald','ov','0084',null,321,410,59],
    ['0897','Viljandi linn','ov','0084',null,1341,817,224],
    ['0899','Viljandi vald','ov','0084',null,553,601,95],
    ['0087','Võru maakond','mk','0087',null,753,428,303],
    ['0145','Antsla vald','ov','0087',null,175,353,35],
    ['0698','Rõuge vald','ov','0087',null,169,184,20],
    ['0732','Setomaa vald','ov','0087',null,293,192,14],
    ['0919','Võru linn','ov','0087',null,979,609,180],
    ['0917','Võru vald','ov','0087',null,609,361,58]
  ],
  defaultArea: ''
};
