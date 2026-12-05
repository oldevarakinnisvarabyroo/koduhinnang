# Koduhinnang – käivitamise juhend

## Failid
- `index.html` – pealeht koos hinnakalkulaatori ja päringuvormiga
- `privaatsus.html` – privaatsuspoliitika (lase juristil üle vaadata)
- `config.js` – **kõik muudetavad andmed on siin.** Teisi faile pole vaja puutuda.
- `style.css`, `app.js` – kujundus ja loogika
- `robots.txt`, `sitemap.xml` – otsingumootoritele (muuda domeen, kui see on teine)

## 1. Päringud e-posti (10 min)
1. Loo konto aadressil formspree.io → New form → kopeeri aadress (`https://formspree.io/f/...`).
2. Pane see faili `config.js` välja `formEndpoint` alla.
3. Formspree seadetes lisa maaklerite e-postid saajateks.

Kui soovid päringuid Google Sheetsi, CRM-i või SMS-iga maaklerile, kasuta Formspree asemel Make.com-i või Zapieri webhooki (sama väli).

## 2. Täida config.js
- Ettevõtte andmed (juriidiline nimi, registrikood, aadress, telefon, e-post). **Kohustuslik.**
- `areas` – hinnad EHAK koodi järgi (maakond, vald/linn, Tallinna ja Kohtla-Järve linnaosad, Tartu ja Pärnu linnaosad): korteri ja eramu mediaan €/m² + tehingute arv. Allikas kinnisvarakanal.ee/hinnastatistika (Maa- ja Ruumiameti tehingud, 12 kuud). Uuendatakse kord kvartalis.
- Aadressiväli otsib aadressi Maa- ja Ruumiameti tasuta teenusest In-ADS ja valib piirkonna koodi järgi automaatselt.
- `buyers` – aktiivsete ostjate arv CRM-ist piirkonna koodi järgi, nt `'0482': 14` (Mustamäe).
- `agents`, `recentSales`, `testimonials`, `stats` – **ainult päris andmed.** Tühjad plokid on lehel peidus.
- `callbackPromise` – luba ainult sellist aega, mida maaklerid päriselt peavad.

## 3. Pane leht üles (15 min, tasuta)
1. netlify.com → Sign up → „Add new site“ → „Deploy manually“ → lohista kogu kaust sinna.
2. Domain settings → lisa oma domeen (nt koduhinnang.ee, osta zone.ee-st või veebimajutus.ee-st).
3. HTTPS lülitub automaatselt sisse.

## 4. Reklaamid ja mõõtmine
- Meta Pixel ID → `metaPixelId`; Google Analytics 4 ID → `ga4Id`.
- Lead-sündmus saadetakse automaatselt (Meta: `Lead`, GA4: `generate_lead`) – kasuta seda kampaaniate optimeerimiseks.
- Pane reklaamilinkidele UTM-id, nt `?utm_source=facebook&utm_campaign=mustamae`. Need jõuavad iga päringuga kaasa.
- Lingiga `?piirkond=tln-mustamae` on piirkond kalkulaatoris ette valitud (kasuta piirkonnapõhistes reklaamides).

## 5. Enne käivitamist proovi läbi
- Täida kalkulaator telefonis ja arvutis lõpuni ning veendu, et päring jõudis e-posti.
- Kontrolli, et privaatsuspoliitikas pole nurksulgudes kohti.

## NB: vahemälu
Pärast `style.css`, `app.js` või `config.js` muutmist suurenda failides `index.html` ja `privaatsus.html` linkide lõpus olevat `?v=` numbrit, muidu näevad külastajad vana versiooni.

## Piirkondade hinnalehed (/hinnad/)
- 385 staatilist lehte (maakonnad, vallad/linnad, linnaosad, asulad) genereeritakse `config.js` andmetest skriptiga `node tools/build-hinnad.js`.
- GitHub Action `.github/workflows/hinnalehed.yml` käivitab selle automaatselt, kui `config.js` muutub. Käsitsi: käivita skript ja pushi `hinnad/` ning `sitemap.xml`.
- Iga lehe nupp avab kalkulaatori: `/?asula=KOOD#hinda` või `/?piirkond=KOOD#hinda`.
- Google Search Console: omand kinnitatud failiga `google7efccb53931d2341.html` (ära kustuta), sitemap esitatud 05.12.2026.
