# Sportska oprema – webshop

Webshop za prodaju sportske opreme, rađen kao školski projekat iz predmeta **NTIP**.
Sastoji se od dva dijela u istom repozitoriju:

- `backend/` – REST API u Laravelu (PostgreSQL baza)
- `frontend/` – web aplikacija u Next.js-u koja koristi taj API

## Mogućnosti

**Kupac (bez prijave)**
- katalog proizvoda s pretragom po nazivu, filtrom po kategoriji i paginacijom
- detalji proizvoda sa slikom, cijenom i stanjem na zalihi
- vijesti (samo objavljene)
- vremenska prognoza za 5 dana s preporukom za trening na otvorenom (Open-Meteo API)
- registracija, prijava i promjena zaboravljene lozinke putem emaila

**Prijavljeni korisnik**
- korpa: dodavanje, promjena količine, uklanjanje stavke, pražnjenje korpe
- narudžba iz korpe s podacima za dostavu (ime, prezime, telefon, adresa, grad, poštanski broj)
  i sažetkom (stavke, međuzbirovi, ukupno)
- pregled svojih narudžbi i otkazivanje narudžbe dok je na čekanju

**Administracija (admin i manager)**
- dashboard sa statistikom: prihod, broj narudžbi, korisnika i proizvoda, proizvodi s malom zalihom,
  prodaja po mjesecima, top 5 proizvoda, narudžbe po statusu
- proizvodi: dodavanje, izmjena, brisanje (soft delete) i upload slike (JPG/PNG/WEBP, do 2 MB)
- kategorije: dodavanje, izmjena, brisanje (samo ako kategorija nema proizvoda)
- vijesti: dodavanje, izmjena, brisanje, objava sa datumom (`published_at`)
- narudžbe svih kupaca i promjena statusa: `pending`, `paid`, `shipped`, `delivered`, `cancelled`

Poslovna pravila koja provodi backend:
- količina u korpi i narudžbi ne može biti veća od zalihe
- pri narudžbi se zaliha umanjuje u transakciji, a proizvodi se zaključavaju (`lockForUpdate`)
- cijena se u stavci narudžbe pamti onakva kakva je bila u trenutku narudžbe
- pri otkazivanju narudžbe zaliha se vraća; otkazana narudžba se više ne može mijenjati

## Izgled aplikacije

### Kupac

**Početna stranica i katalog:** hero sekcija, vremenska prognoza za Sarajevo s preporukom za trening
i katalog proizvoda sa slikama, pretragom i filtrom po kategoriji.

![Početna stranica s prognozom i katalogom](docs/screenshots/02-pocetna-katalog.png)

**Registracija:** ime, email, lozinka i potvrda lozinke. Nov korisnik dobija ulogu `user`.

![Forma za registraciju](docs/screenshots/10-registracija.png)

**Korpa i podaci za dostavu:** stavke s promjenom količine, forma za dostavu s imenom i prezimenom
popunjenim iz profila i sažetak narudžbe s istaknutim ukupnim iznosom.

![Korpa s formom za dostavu i sažetkom narudžbe](docs/screenshots/04-korpa-dostava.png)

**Detalji narudžbe:** poruka nakon uspješne narudžbe, status, primalac, telefon, adresa dostave,
stavke i ukupna cijena. Dok je narudžba na čekanju, kupac je može otkazati.

![Detalji kreirane narudžbe](docs/screenshots/05-detalji-narudzbe.png)

### Zaboravljena lozinka

**Zahtjev za promjenu lozinke:** korisnik unosi email, a aplikacija mu šalje link.

![Forma za zaboravljenu lozinku](docs/screenshots/03-zaboravljena-lozinka.png)

**Mail s linkom (Mailpit):** link vodi na stranicu `/reset-password` na frontendu i vrijedi 60 minuta.
Tekst maila je Laravelov standardni, na engleskom.

![Mail za promjenu lozinke u Mailpitu](docs/screenshots/01-mail-promjena-lozinke.png)

### Administracija (admin i manager)

**Novi proizvod:** naziv, kategorija, brend, cijena, stanje, opis, slika s pregledom
(JPG, PNG ili WEBP do 2 MB) i oznaka da li je proizvod vidljiv u katalogu.

![Forma za novi proizvod](docs/screenshots/06-admin-novi-proizvod.png)

**Nova kategorija:** forma s nazivom. U pozadini je lista kategorija s brojem proizvoda.

![Forma za novu kategoriju](docs/screenshots/07-admin-nova-kategorija.png)

**Nova vijest:** naslov, sadržaj i datum objave. Bez datuma vijest nije objavljena, a s datumom
u budućnosti prikazuje se tek tada.

![Forma za novu vijest](docs/screenshots/08-admin-nova-vijest.png)

**Narudžbe:** narudžbe svih kupaca s ukupnim iznosom i statusom. Status se mijenja iz padajuće liste,
a otkazana narudžba se više ne može mijenjati.

![Admin lista narudžbi s promjenom statusa](docs/screenshots/09-admin-narudzbe.png)

## Tehnologije

| Dio | Tehnologije |
| --- | --- |
| Backend | PHP 8.3+, Laravel 13, Laravel Sanctum (API tokeni), spatie/laravel-permission (uloge), darkaonline/l5-swagger (Swagger / OpenAPI) |
| Baza | PostgreSQL |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui (Radix UI), React Hook Form + Zod, Recharts, lucide-react |
| Ostalo | Mailpit (lokalno hvatanje mailova), Open-Meteo (vremenska prognoza) |

## Arhitektura

```
Browser
  │  (samo cookie, token nije dostupan JavaScriptu)
  ▼
Next.js (frontend, :3000)
  ├─ proxy.ts                  – preusmjerava neprijavljene sa /cart, /orders, /admin na /login
  ├─ app/api/auth/*            – login/register/logout: token sprema u httpOnly cookie
  ├─ app/api/[...path]         – proxy: prosljeđuje /api/* na Laravel i dodaje Bearer token iz cookieja
  └─ server komponente         – čitaju podatke direktno s API-ja (lib/api.ts)
  │
  ▼  Authorization: Bearer <token>
Laravel API (backend, :8000/api)
  ├─ middleware   – auth:sanctum, role:admin|manager, throttle
  ├─ FormRequest  – validacija ulaza (app/Http/Requests)
  ├─ kontroler    – tanak, samo poziva servis (app/Http/Controllers/Api)
  ├─ servis       – poslovna logika (app/Services)
  ├─ model        – Eloquent modeli (app/Models)
  └─ Resource     – oblik JSON odgovora (app/Http/Resources)
  │
  ▼
PostgreSQL (baza sportska_oprema)
```

Na primjer, `POST /api/orders` prolazi ovim redom: `auth:sanctum` → `StoreOrderRequest` (validacija) →
`OrderController::store` → `OrderService::createFromCart` (transakcija, zaliha, stavke) → modeli
`Order`, `OrderItem`, `Product` → `OrderResource` (JSON).

Proxy na frontendu za greške vraća samo `message` i `errors`, bez Laravel debug ispisa.

## Uloge i ovlasti

Uloge su `admin`, `manager` i `user` (spatie/laravel-permission). Nov korisnik pri registraciji dobija ulogu `user`.

| Ovlast | gost | user | manager | admin |
| --- | :-: | :-: | :-: | :-: |
| katalog, kategorije, vijesti, prognoza | ✓ | ✓ | ✓ | ✓ |
| registracija, prijava, zaboravljena lozinka | ✓ | | | |
| korpa i narudžbe | | ✓ (svoje) | ✓ | ✓ |
| otkazivanje narudžbe na čekanju | | ✓ (svoje) | ✓ (sve) | ✓ (sve) |
| pregled svih narudžbi | | | ✓ | ✓ |
| promjena statusa narudžbe | | | ✓ | ✓ |
| proizvodi, kategorije, vijesti (CRUD) | | | ✓ | ✓ |
| statistika i admin panel | | | ✓ | ✓ |

U trenutnoj verziji **admin i manager imaju iste ovlasti**: sve admin rute koriste `role:admin|manager`.

## API rute

Sve rute imaju prefiks `/api`. Opšti limit je 60 zahtjeva u minuti po korisniku ili IP adresi.

**Javne**

| Metoda | Ruta | Opis |
| --- | --- | --- |
| POST | `/register` | registracija (10 zahtjeva/min) |
| POST | `/login` | prijava, vraća token (10/min) |
| POST | `/forgot-password` | šalje link za promjenu lozinke (5/min) |
| POST | `/reset-password` | postavlja novu lozinku pomoću tokena (5/min) |
| GET | `/products` | lista aktivnih proizvoda (`search`, `category_id`, `page`) |
| GET | `/products/{product}` | jedan proizvod |
| GET | `/categories` | lista kategorija s brojem proizvoda |
| GET | `/categories/{category}` | jedna kategorija |
| GET | `/news` | objavljene vijesti |
| GET | `/news/{news}` | jedna objavljena vijest |
| GET | `/weather` | prognoza (`latitude`, `longitude`; zadano Sarajevo) |

**Prijavljeni korisnik** (`auth:sanctum`)

| Metoda | Ruta | Opis |
| --- | --- | --- |
| POST | `/logout` | odjava (briše trenutni token) |
| GET | `/me` | podaci o korisniku s ulogama |
| GET | `/cart` | korpa |
| POST | `/cart/items` | dodaj proizvod u korpu |
| PUT | `/cart/items/{productId}` | promijeni količinu |
| DELETE | `/cart/items/{productId}` | ukloni stavku |
| DELETE | `/cart` | isprazni korpu |
| GET | `/orders` | moje narudžbe (admin i manager vide sve) |
| POST | `/orders` | narudžba iz korpe |
| GET | `/orders/{order}` | jedna narudžba |
| POST | `/orders/{order}/cancel` | otkazivanje narudžbe na čekanju |

**Admin i manager** (`auth:sanctum`, `role:admin|manager`)

| Metoda | Ruta | Opis |
| --- | --- | --- |
| POST | `/products` | novi proizvod |
| PUT | `/products/{product}` | izmjena proizvoda |
| POST | `/products/{product}/image` | upload slike (multipart, polje `image`) |
| DELETE | `/products/{product}` | brisanje proizvoda (soft delete) |
| POST | `/categories` | nova kategorija |
| PUT | `/categories/{category}` | izmjena kategorije |
| DELETE | `/categories/{category}` | brisanje kategorije |
| GET | `/admin/news` | sve vijesti, i neobjavljene |
| POST | `/news` | nova vijest |
| PUT | `/news/{news}` | izmjena vijesti |
| DELETE | `/news/{news}` | brisanje vijesti |
| PUT | `/orders/{order}/status` | promjena statusa narudžbe |
| GET | `/admin/statistics` | statistika za dashboard |

Sve rute su opisane i u Swagger UI: <http://localhost:8000/api/documentation>.

## Baza podataka

Tabele iz migracija (`backend/database/migrations`):

| Tabela | Namjena |
| --- | --- |
| `users` | korisnici |
| `password_reset_tokens` | tokeni za promjenu lozinke |
| `sessions` | sesije (Laravel) |
| `cache`, `cache_locks` | keš (npr. vremenska prognoza 30 min) |
| `jobs`, `job_batches`, `failed_jobs` | redovi poslova (Laravel) |
| `personal_access_tokens` | Sanctum API tokeni |
| `roles`, `permissions`, `model_has_roles`, `model_has_permissions`, `role_has_permissions` | uloge (spatie/laravel-permission) |
| `categories` | kategorije (`name`, `slug`) |
| `products` | proizvodi (`category_id`, `name`, `slug`, `description`, `brand`, `price`, `stock`, `image`, `is_active`, `deleted_at`) |
| `carts` | korpa korisnika |
| `cart_items` | stavke korpe (`product_id`, `quantity`) |
| `orders` | narudžbe (`status`, `total`, `shipping_address`, `shipping_name`, `shipping_phone`, `shipping_city`, `shipping_postal_code`) |
| `order_items` | stavke narudžbe (`product_id`, `quantity`, `price` u trenutku narudžbe) |
| `news` | vijesti (`author_id`, `title`, `content`, `published_at`) |

## Pokretanje

Potrebno je: PHP 8.3+, Composer, PostgreSQL, Node.js 20.9+ i npm. Za mailove je potreban Mailpit,
koji dolazi uz Laragon.

### 1. Backend (Laravel API)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

U PostgreSQL-u napravi praznu bazu `sportska_oprema`. U `.env` upiši korisnika i lozinku za bazu:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=sportska_oprema
DB_USERNAME=postgres
DB_PASSWORD=
```

Zatim napravi tabele, testne podatke i link za slike proizvoda, pa pokreni server:

```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

API je na <http://localhost:8000/api>, a Swagger UI na <http://localhost:8000/api/documentation>.
Nakon izmjene Swagger atributa u kontrolerima dokumentaciju osvježi sa `php artisan l5-swagger:generate`.

### 2. Mailpit (promjena lozinke)

Mailpit mora biti pokrenut u Laragonu. Postavke su već u `.env.example`:

```env
MAIL_MAILER=smtp
MAIL_HOST=127.0.0.1
MAIL_PORT=1025
MAIL_FROM_ADDRESS="no-reply@sportska-oprema.test"
MAIL_FROM_NAME="Sportska oprema"
FRONTEND_URL=http://localhost:3000
```

Poslani mailovi se vide na <http://localhost:8025>. Link u mailu vodi na
`{FRONTEND_URL}/reset-password?token=...&email=...` i vrijedi 60 minuta.

### 3. Frontend (Next.js)

```bash
cd frontend
npm install
```

U folderu `frontend` napravi fajl `.env.local` s adresom API-ja:

```env
API_URL=http://localhost:8000/api
```

Pokreni razvojni server:

```bash
npm run dev
```

Aplikacija je na <http://localhost:3000>. Za produkcijski build pokreni `npm run build`, pa `npm start`.

## Test nalozi

Seeder (`php artisan migrate --seed`) pravi ove naloge. Svi imaju lozinku `password`.

| Uloga | Email | Lozinka |
| --- | --- | --- |
| admin | `admin@shop.test` | `password` |
| manager | `manager@shop.test` | `password` |
| user | `user@shop.test` | `password` |

Seeder pravi i 4 kategorije (Obuća, Odjeća, Fitness, Lopte) i 8 proizvoda s nasumičnom zalihom
(5–50 kom.). Proizvodi nemaju slike, a vijesti se ne seedaju.

## Sigurnost

- **Token nije dostupan JavaScriptu.** Sanctum token se čuva u `httpOnly` cookieju
  (`sameSite=lax`, `secure` u produkciji). Do Laravela ga dodaje samo Next.js server.
- **Ovlasti provjerava backend.** Pristup štiti middleware `auth:sanctum` i `role:admin|manager`.
  Provjera u Next.js-u (`proxy.ts`, admin layout) služi samo boljem prikazu.
- **Kupac vidi samo svoje.** Korisnik može otvoriti i otkazati samo svoje narudžbe (`OrderService`).
  Za tuđu narudžbu frontend prikazuje 404.
- **Validacija.** Svaki ulaz prolazi kroz FormRequest klase. Iste provjere postoje i u formama na frontendu (Zod).
- **Ograničenje zahtjeva.**
  - `/register` i `/login`: 10 u minuti
  - `/forgot-password` i `/reset-password`: 5 u minuti
  - ostale rute: 60 u minuti
- **Lozinke.**
  - Spremaju se kao hash (`Hash::make`).
  - Promjena lozinke briše sve tokene korisnika, pa je odjavljen sa svih uređaja.
  - `/forgot-password` uvijek vraća istu poruku i ne otkriva da li račun postoji.
- **Upload slika.** Dozvoljeni su samo JPG, PNG i WEBP do 2 MB, a stara slika se briše pri zamjeni.
- **Greške.** Proxy ne prosljeđuje Laravel debug ispis (stack trace) u browser.
- **CORS.** Dozvoljen je samo `http://localhost:3000`.

## Status

**Urađeno:** sve navedeno u sekciji *Mogućnosti*.

**Planirano / nije implementirano:**
- **Automatski testovi.** U `backend/tests` su samo početni primjeri iz Laravela, a frontend nema testova.
- **Dvofaktorska prijava (2FA).**
- **Prijava preko Google računa.**
- **Mail na bosanskom.** Mail za promjenu lozinke koristi Laravelov standardni tekst na engleskom.
- **Potvrda email adrese.** Kolona `email_verified_at` postoji, ali se ne koristi.
- **Rok trajanja tokena.** Sanctum tokeni nemaju rok trajanja (`expiration` je `null`) i brišu se
  pri odjavi ili promjeni lozinke.
- **Odvojene ovlasti za admina i managera.** Sada imaju iste ovlasti.
- **Zaštita Swagger dokumentacije.** Dokumentacija je javno dostupna.
- **Online plaćanje.** Status `paid` mijenja admin ili manager ručno.

**Poznati problem:** migracija `2026_12_13_174145_add_soft_deletes_to_products_table` dodaje kolonu
`deleted_at`, koju `create_products_table` već pravi. Zato bi `php artisan migrate --seed` na praznoj
bazi mogao stati s greškom da kolona već postoji. To treba popraviti prije predaje.
