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
 */

// Kuhu e-kiri saadetakse. Mitu aadressi komaga: 'mari@oldevara.ee,jaan@oldevara.ee'
var EPOSTID = 'sinu@email.ee';

var VEERUD = [
  'aeg', 'prioriteet', 'nimi', 'telefon', 'email', 'tyyp', 'piirkond', 'aadress',
  'pind_m2', 'tube', 'korrus', 'ehitatud', 'seisukord', 'muugiplaan', 'hinnang',
  'maakler', 'ostjaid_piirkonnas', 'noustumus',
  'utm_source', 'utm_campaign', 'utm_content', 'gclid', 'fbclid', 'referrer', 'leht'
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents || '{}');
    if (d.company) return ok_(); // spämmirobot

    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sh.getLastRow() === 0) {
      sh.appendRow(VEERUD);
      sh.getRange(1, 1, 1, VEERUD.length).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
    d.aeg = Utilities.formatDate(new Date(), 'Europe/Tallinn', 'dd.MM.yyyy HH:mm');
    sh.appendRow(VEERUD.map(function (k) { return d[k] == null ? '' : String(d[k]); }));

    var keha = [
      'Prioriteet: ' + d.prioriteet,
      'Nimi: ' + d.nimi,
      'Telefon: ' + d.telefon,
      'E-post: ' + (d.email || '-'),
      '',
      d.tyyp + ', ' + d.piirkond + (d.aadress ? ', ' + d.aadress : ''),
      d.pind_m2 + ' m², ' + d.tube + ' tuba, ' + d.korrus + '. korrus, ehitatud ' + d.ehitatud,
      'Seisukord: ' + d.seisukord,
      'Müügiplaan: ' + d.muugiplaan,
      'Esialgne hinnang: ' + d.hinnang,
      '',
      'Allikas: ' + (d.utm_source || d.referrer || 'otse') + (d.utm_campaign ? ' / ' + d.utm_campaign : ''),
      'Kõik päringud: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
    ].join('\n');
    MailApp.sendEmail(EPOSTID, d._subject || 'Uus päring koduhinnang.ee-st', keha);
    return ok_();
  } finally {
    lock.releaseLock();
  }
}

function ok_() {
  return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
}
