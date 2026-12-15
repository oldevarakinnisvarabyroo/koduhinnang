/**
 * Koduhinnang.ee – päringud Google Sheetsi + e-kiri maakleritele.
 *
 * KASUTAMINE
 * 1. Ava uus Google Sheet (sheets.new), pane nimeks "Koduhinnang päringud".
 * 2. Menüü: Laiendused → Apps Script. Kustuta seal olev kood ja kleebi see fail asemele.
 * 3. Muuda allpool rida EPOSTID – kuhu iga uus päring saadetakse.
 * 4. Salvesta (kettaikoon). Juuruta → Uus juurutus → tüüp "Veebirakendus":
 *      Käivita kasutajana: Mina
 *      Juurdepääs: Kõik
 *    → Juuruta → anna load (Google hoiatab "rakendus pole kontrollitud":
 *      vali Täpsemalt → Ava ... (ohtlik) – see on sinu enda skript).
 * 5. Kopeeri veebirakenduse URL (https://script.google.com/macros/s/.../exec)
 *    ja pane see config.js faili väljale formEndpoint.
 *
 * PIPEDRIVE (valikuline) – iga päring tekib Pipedrive'i Leads inbox'i:
 * 1. Pipedrive: profiilipilt → Isiklikud eelistused → API → kopeeri isiklik API-tunnus.
 * 2. Apps Script: vasakul hammasratas (Projekti seaded) → Skripti atribuudid →
 *    Lisa skripti atribuut: nimi PIPEDRIVE_TOKEN, väärtus = see tunnus → Salvesta.
 * 3. Valikuline: käivita üks kord funktsioon testPipedrive (loob test-lead'i).
 * Uut juurutust pole vaja – atribuuti loetakse iga päringu juures.
 */

// Kuhu e-kiri saadetakse. Mitu aadressi komaga: 'mari@oldevara.ee,jaan@oldevara.ee'
var EPOSTID = 'sinu@email.ee';

// Kinnituskiri päringu saatjale. NB: saatjana näeb klient selle Google'i konto aadressi,
// mille all skript töötab (vastused lähevad VASTA_AADRESS-ile). false = ei saadeta.
var KINNITUSKIRI = false;
var VASTA_AADRESS = 'info@koduhinnang.ee';

var VEERUD = [
  'aeg', 'prioriteet', 'nimi', 'telefon', 'email', 'tyyp', 'piirkond', 'aadress',
  'pind_m2', 'tube', 'korrus', 'ehitatud', 'seisukord', 'muugiplaan', 'lisainfo', 'hinnang',
  'maakler', 'ostjaid_piirkonnas', 'noustumus',
  'utm_source', 'utm_campaign', 'utm_content', 'gclid', 'fbclid', 'referrer', 'leht'
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents || '{}');
    if (d.company) return ok_(); // spämmirobot
    if (d._type === 'hinnang') return logiHinnang_(d); // anonüümne kalkulaatori kasutus, e-kirja ei saadeta

    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    // Päiserida: loo või lisa puuduvad veerud lõppu (vanad read jäävad paika)
    var pais = sh.getLastRow() === 0 ? [] : sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
    VEERUD.forEach(function (k) { if (pais.indexOf(k) < 0) pais.push(k); });
    sh.getRange(1, 1, 1, pais.length).setValues([pais]).setFontWeight('bold');
    sh.setFrozenRows(1);
    d.aeg = Utilities.formatDate(new Date(), 'Europe/Tallinn', 'dd.MM.yyyy HH:mm');
    sh.appendRow(pais.map(function (k) { return d[k] == null ? '' : String(d[k]); }));

    var keha = [
      'Prioriteet: ' + d.prioriteet,
      'Nimi: ' + d.nimi,
      'Telefon: ' + (d.telefon || '- (ei jätnud, võta ühendust e-postiga)'),
      'E-post: ' + (d.email || '-'),
      '',
      d.tyyp + ', ' + d.piirkond + (d.aadress ? ', ' + d.aadress : ''),
      [d.pind_m2 + ' m²', d.tube ? d.tube + ' tuba' : '', d.korrus !== '' && d.korrus != null ? d.korrus + '. korrus' : '', d.ehitatud ? 'ehitatud ' + d.ehitatud : ''].filter(String).join(', '),
      'Seisukord: ' + d.seisukord,
      'Müügiplaan: ' + d.muugiplaan,
      'Lisainfo: ' + (d.lisainfo || '-'),
      'Esialgne hinnang: ' + d.hinnang,
      '',
      'Allikas: ' + (d.utm_source || d.referrer || 'otse') + (d.utm_campaign ? ' / ' + d.utm_campaign : ''),
      'Kõik päringud: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
    ].join('\n');
    var pd = '';
    try { pd = pipedrive_(d, keha); } catch (err) { pd = 'Pipedrive viga: ' + err; }
    if (pd) keha += '\n' + pd;
    MailApp.sendEmail(EPOSTID, d._subject || 'Uus päring koduhinnang.ee-st', keha);
    if (KINNITUSKIRI && d.email && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(d.email))) {
      try {
        MailApp.sendEmail({
          to: String(d.email), replyTo: VASTA_AADRESS, name: 'Koduhinnang',
          subject: 'Saime sinu päringu kätte',
          body: 'Tere' + (d.nimi ? ', ' + d.nimi : '') + '!\n\n' +
            'Aitäh, sinu päring jõudis meieni.\n\n' +
            'Kinnisvara: ' + [d.tyyp, d.aadress || d.piirkond].filter(String).join(', ') + '\n' +
            'Esialgne hinnavahemik: ' + String(d.hinnang || '').replace(/ \(.*\)$/, '') + '\n\n' +
            'Piirkonna maakler võtab sinuga ühendust 1 tööpäeva jooksul, vaatab üle sarnased tehingud ja annab täpse hinnangu. See on tasuta ega kohusta sind millekski.\n\n' +
            'Kui soovid kohe rääkida, helista +372 660 1818 või vasta sellele kirjale.\n\n' +
            'Koduhinnang – OldeVara Kinnisvarabüroo hindamisteenus\nhttps://koduhinnang.ee'
        });
      } catch (err) {}
    }
    return ok_();
  } finally {
    lock.releaseLock();
  }
}

// ---- Pipedrive: isik + lead + märge ----
function pipedrive_(d, keha) {
  var token = PropertiesService.getScriptProperties().getProperty('PIPEDRIVE_TOKEN');
  if (!token) return '';
  var api = function (tee, sisu) {
    var r = UrlFetchApp.fetch('https://api.pipedrive.com/v1/' + tee + '?api_token=' + encodeURIComponent(token), {
      method: 'post', contentType: 'application/json', payload: JSON.stringify(sisu), muteHttpExceptions: true
    });
    var j = JSON.parse(r.getContentText() || '{}');
    if (!j.success) throw new Error(tee + ': ' + r.getContentText().slice(0, 200));
    return j.data;
  };
  var isik = { name: d.nimi || 'Nimetu (koduhinnang.ee)' };
  if (d.telefon) isik.phone = [{ value: String(d.telefon), primary: true, label: 'mobile' }];
  if (d.email) isik.email = [{ value: String(d.email), primary: true, label: 'home' }];
  var p = api('persons', isik);
  var pealkiri = '[' + (d.prioriteet || 'päring') + '] ' + (d.tyyp || 'Kodu') + ', ' + (d.piirkond || '') +
    (d.aadress ? ', ' + d.aadress : '') + ' – koduhinnang.ee';
  var lead = api('leads', { title: pealkiri, person_id: p.id });
  api('notes', { content: keha.replace(/\n/g, '<br>'), lead_id: lead.id });
  return 'Pipedrive: lead loodud (' + pealkiri + ')';
}

function testPipedrive() {
  Logger.log(pipedrive_({ nimi: 'TEST Koduhinnang', telefon: '+3725000000', email: 'test@example.com',
    prioriteet: 'TEST', tyyp: 'korter', piirkond: 'Tallinn' }, 'Test-lead, võib kustutada.'));
}

// ---- Anonüümne hinnangute logi (leht "Hinnangud") ----
var H_VEERUD = ['aeg', 'tyyp', 'piirkond', 'aadress', 'pind_m2', 'tube', 'korrus', 'ehitatud', 'seisukord',
  'muugiplaan', 'hinnang', 'tapsus', 'utm_source', 'utm_campaign', 'gclid', 'referrer'];
function logiHinnang_(d) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Hinnangud') || ss.insertSheet('Hinnangud');
  if (sh.getLastRow() === 0) { sh.appendRow(H_VEERUD); sh.getRange(1, 1, 1, H_VEERUD.length).setFontWeight('bold'); sh.setFrozenRows(1); }
  d.aeg = Utilities.formatDate(new Date(), 'Europe/Tallinn', 'dd.MM.yyyy HH:mm');
  sh.appendRow(H_VEERUD.map(function (k) { return d[k] == null ? '' : String(d[k]).slice(0, 300); }));
  return ok_();
}

function ok_() {
  return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
}
