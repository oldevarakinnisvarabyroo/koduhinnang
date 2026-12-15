# Muudatuste logi (konversiooni jälgimine)

Iga muudatuse juures: kuupäev, mis muutus, miks ja lähteandmed, et järgmisel korral mõju võrrelda.

## 15.12.2026 – Samm 1: kirjutatud aadress võetakse automaatselt esimesest vastest
- **Mis:** kui külastaja kirjutab aadressi, aga ei vali seda nimekirjast ja vajutab „Edasi“, valitakse esimene In-ADS vaste (varem tuli veateade „Vali aadress nimekirjast“).
- **Miks:** 1.–15.12 jõudis sammu 2 vaid 48 kasutajat 72-st (33% kadu sammul 1; mobiilis 34/53 = 36% kadu, arvutis 14/19 = 26%). Mobiilis sulgub nimekiri sageli enne valimist.
- **Lähteandmed (GA4, 1.–15.12):** kasutajad 72 (mobiil 53, arvuti 19) → calc_step_2 48 → calc_step_3 46 → calc_step_4 39 → calc_form_start 7 → generate_lead 5. Google Ads: ~252 €, 129 klikki.
- **Jälgi:** calc_step_2 / kasutajad (eesmärk > 67%), eriti mobiilis.
- **NB:** samm 4 (hind peidetud kuni nime+e-postini) muudeti 14.12 – selle mõju hinnata eraldi (calc_step_4 → generate_lead, lähtepunkt 5/39 = 13%).
