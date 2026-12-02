# Sajt Predškolske ustanove „Mazza“ — Niš

React (Create React App) + TypeScript + MUI. Sajt je na srpskom (latinica) i
pripremljen za SEO/AEO za tržište Srbije, posebno za Niš.

## Pokretanje

```bash
npm install
npm start          # razvojni server na http://localhost:3000
npm test           # dimni testovi (renderovanje stranica, kontakt linkovi, podnožje)
npm run build      # produkcijska verzija: sitemap.xml + build + pre-rendering
npm run sitemap    # samo ponovno generisanje public/sitemap.xml
npm run prerender  # samo ponovno snimanje stranica (posle build-a)
npm run slike      # priprema fotografija vrtića (posle dodavanja novih)
npm run galerija   # priprema fotografija za stranicu „Galerija"
```

## Struktura

```
public/
  dokumenti/            PDF obrasci ustanove za preuzimanje
  images/vrtici/       fotografije vrtića (pravi ih npm run slike)
  images/logo-mazza.png logotip (izvučen iz Logo/logotip.psd)
  images/og-mazza.png   slika za deljenje linka na mrežama (1200×630)
  index.html            osnovni HTML (meta oznake postavlja aplikacija)
  robots.txt            + sitemap.xml (generiše se skriptom)
  _redirects, .htaccess  da sve adrese otvara React aplikacija
  upitnik.php           šalje odgovore iz upitnika e-mailom (radi samo na Yunet-u)
scripts/
  generate-sitemap.js           pravi sitemap.xml iz src/routes.ts
  prepare-gallery.js            priprema fotografije za stranicu „Galerija"
  prepare-photos.js             priprema fotografije vrtića za web
src/
  routes.ts        spisak stranica i njihove adrese (bez jezičkog prefiksa)
  theme.ts         MUI tema: boje iz logotipa i font Baloo 2 (jedan font svuda)
  data/site.ts     adrese, telefoni, e-mail adrese, radno vreme, dokumenti
  data/photos.ts   spisak fotografija (generiše ga skripta)
  i18n/sr.ts       sav tekst sajta — ovde se menjaju reči
  i18n/types.ts    oblik sadržaja (ako nekad zatreba drugi jezik, prati ovaj tip)
  components/      zaglavlje, podnožje, uvodni ekran, SEO, gradivni blokovi
  pages/           stranice sa posebnim izgledom (početna, program, upis…)
```

## Kako se menja sadržaj

- **Tekst:** `src/i18n/sr.ts` — naslovi, pasusi, liste, meta opisi i česta pitanja.
- **Telefoni, adrese, e-mail:** `src/data/site.ts`. Telefon se otvara pozivom
  (`tel:`), e-mail otvara poštu (`mailto:`), adresa otvara Google mape u novom tabu.
- **Nove stranice:** dodati ključ u `PAGES` u `src/routes.ts` (sa slug-om), tekst u
  `src/i18n/sr.ts` i, ako treba poseban izgled, komponentu u `src/pages` i unos u
  `CUSTOM_PAGES` u `src/App.tsx`.
- **Boje i font:** `src/theme.ts` (`BRAND.orange` je tačna boja iz logotipa,
  `#F04E23`). Font je Baloo 2 i učitava se u `public/index.html`.

## Slike i dokumenti

- **Fotografije vrtića** stoje u `public/images/vrtici/mazza-1|2|3`. Ne dodaju se
  ručno: originali (8000+ px, 15-30 MB) se pripremaju skriptom

  ```bash
  npm run slike     # smanji originale i osveži spisak slika
  ```

  Skripta (`scripts/prepare-photos.js`) pravi dve veličine — 1600 px za veliki
  prikaz i 800 px za mrežu — i upisuje spisak u `src/data/photos.ts`
  (taj fajl se ne menja ručno). Putanje do foldera sa originalima su na vrhu
  skripte, u `SOURCES`; za nove slike samo ubaciti fajlove u te foldere i
  ponovo pokrenuti `npm run slike`.
- **Galerija** (izleti, predstave, aktivnosti — sve zajedno, bez kategorija):
  originali idu u `Pomocni Materijali/Galerija`, pa `npm run galerija` pravi
  smanjene slike u `public/images/galerija/` i spisak u `src/data/galleryPhotos.ts`.
  Ne ubacivati originale direktno u `public/` (skripta taj folder briše i pravi iznova).
- Koja fotografija vrtića ide uz koju uzrasnu grupu na stranici „Programi" piše
  u `src/data/programPhotos.ts`.
- Stranice bez fotografija koriste SVG ilustracije iz
  `src/components/PlaceholderImage.tsx`.
- **PDF obrasci** stoje u `public/dokumenti`. Kada stigne nov ili izmenjen obrazac,
  fajl se ubaci u taj folder i doda u `DOCUMENTS` u `src/data/site.ts`, a naziv
  koji se vidi na sajtu u `documents` u `src/i18n/sr.ts`. Imena fajlova bez
  razmaka i bez ćirilice, da bi linkovi radili na svakom hostingu.
- Logotip je izvučen iz `Logo/logotip.psd` (providna pozadina, bez memoranduma) i
  koristi se u zaglavlju, podnožju i na uvodnom ekranu preko `src/components/Logo.tsx`.

## Upitnik za roditelje (slanje na e-mail)

Upitnik na `/kutak-za-roditelje/upitnik-za-roditelje` je anoniman. Kad se pošalje,
aplikacija šalje pitanja i odgovore skriptu `public/upitnik.php`, a skripta ih
PHP funkcijom `mail()` šalje na **office@vrticmazza.rs** (pošiljalac je
info@vrticmazza.rs). Adrese se menjaju na vrhu `upitnik.php`.

- Radi samo na hostingu sa PHP-om (Yunet). Na Netlify-u i lokalno (`npm start`)
  slanje ne radi i prikazuje se poruka o grešci.
- Posle prve objave na Yunet-u popuniti upitnik jednom i proveriti da je mejl
  stigao na office@ (i da nije u spamu).

Pitanja su u `survey` u `src/i18n/sr.ts`. Novo pitanje se automatski šalje u mejlu, skriptu ne treba menjati.

## Domeni i preusmeravanje

Jedina prava adresa sajta je **https://vrticmazza.rs** (bez www). Ona stoji u
canonical oznakama, JSON-LD-u, `sitemap.xml`, `robots.txt` i `llms.txt`.

`public/.htaccess` (Yunet) trajno (301) preusmerava na nju, uz istu putanju:

- `www.vrticmazza.rs` → `vrticmazza.rs`
- `vrticmazza.edu.rs` i `www.vrticmazza.edu.rs` → `vrticmazza.rs`
- `http://` → `https://`

Da bi to radilo, na Yunet-u (cPanel):

1. `vrticmazza.edu.rs` dodati kao **alias (parked domain)** glavnog domena, da
   pokazuje na isti folder sa sajtom. DNS oba domena mora da vodi na Yunet.
2. **SSL sertifikat** (AutoSSL / Let's Encrypt) mora da pokrije sva četiri imena:
   `vrticmazza.rs`, `www.vrticmazza.rs`, `vrticmazza.edu.rs`, `www.vrticmazza.edu.rs`.
   Bez toga `https://vrticmazza.edu.rs` prikazuje upozorenje pre preusmeravanja.
3. U Google Search Console dodati `vrticmazza.rs` (Domain property) i poslati
   `https://vrticmazza.rs/sitemap.xml`.

## SEO i AEO

- Svaka stranica ima svoj `<title>`, opis i `canonical` — `src/components/Seo.tsx`.
- Strukturirani podaci (JSON-LD): `ChildCare` / `EducationalOrganization` sa sve tri
  lokacije i koordinatama, `WebPage`, `BreadcrumbList` i `FAQPage`.
- Pitanja i odgovori na stranicama („Česta pitanja“) su isti oni koji idu u
  `FAQPage`, što pomaže da se odgovori pojave u Google pretrazi i AI odgovorima.
- `public/sitemap.xml` (20 adresa) generiše se automatski pri `npm run build`.
- `public/llms.txt` je kratak opis ustanove za AI pretraživače (adrese, telefoni,
  spisak stranica, česta pitanja). Ažurirati ga kad se menjaju kontakti ili stranice.
- Lokalni signali za Niš: `geo.region RS-NIS`, koordinate objekata, adrese i
  telefoni u JSON-LD i u podnožju svake stranice.

## Pretraživači i AI botovi

Sajt je **otvoren** za Google, ostale pretraživače i AI botove (GPTBot,
ClaudeBot, PerplexityBot, Google-Extended…):

| Gde | Šta stoji sada |
| --- | --- |
| `src/data/site.ts` | `ALLOW_INDEXING = true` → svaka stranica šalje `index, follow` |
| `public/robots.txt` | `Allow: /` za sve + izričito za AI botove, uz adresu `sitemap.xml` |
| `public/llms.txt` | sažetak sajta za AI asistente |

Ako bi sajt ponovo trebalo sakriti: u `src/data/site.ts` upisati
`ALLOW_INDEXING = false`, u `public/robots.txt` staviti `User-agent: *` +
`Disallow: /`, a u `netlify.toml` dodati zaglavlje
`X-Robots-Tag = "noindex, nofollow"` za `/*` (pokriva i PDF-ove i slike).

Posle objave prijaviti sajt i `sitemap.xml` u Google Search Console i Bing
Webmaster Tools.

### Preporuka pre objave

1. U `src/data/site.ts` proveriti `SITE_URL` (može i preko `REACT_APP_SITE_URL`
   u `netlify.toml`, korisno dok se testira na `*.netlify.app` adresi).
2. Napraviti Google Business Profile za sva tri objekta i povezati ih sa sajtom.

### Pre-rendering (statički HTML po stranici)

Google izvršava JavaScript, ali GPTBot, ClaudeBot, PerplexityBot i većina drugih
AI botova ne. Zato `npm run build` na kraju pokreće `scripts/prerender.js`: on u
headless Chrome-u (paket `puppeteer`) otvara svaku stranicu iz `src/routes.ts` i
snima gotov HTML — tekst, naslov, opis, canonical, JSON-LD i stilove:

- `/` → `build/index.html`, `/upis` → `build/upis.html`,
  `/program/vrticke-grupe` → `build/program/vrticke-grupe.html`
- nepostojeća adresa → `build/404.html` (vraća se sa pravom 404 greškom)

Posetilac odmah vidi uvodni ekran i stranicu, a React zatim preuzima kao i ranije.
Nova stranica dodata u `src/routes.ts` se snima automatski.

Kako hosting pronalazi snimke:

- **Yunet (Apache)** — `public/.htaccess`: `/upis` služi `upis.html`, `/upis/`
  se preusmerava (301) na `/upis`, a nepoznata adresa dobija `404.html`.
- **Netlify** — sam služi `upis.html` za `/upis` i `404.html` za nepoznate adrese.

Na Yunet uvek slati ceo sadržaj foldera `build/` (sa `.htaccess` i svim `.html`
fajlovima i podfolderima).

## Uvodni ekran

Pri otvaranju sajta prikazuje se logotip i „Osnovano 1990.“ dve sekunde, zatim se
blago rastapa i otkriva sajt (`src/components/SplashScreen.tsx`, konstante
`SPLASH_VISIBLE_MS` i `SPLASH_FADE_MS`). Posetiocima koji su u sistemu isključili
animacije (`prefers-reduced-motion`) sajt se prikazuje odmah, bez uvodnog ekrana.
