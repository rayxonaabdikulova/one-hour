# BIR SOAT — Texnik topshiriq (qisqacha)

Asosiy qoida: **60 daqiqa yordam = 1 vaqt krediti**. Kredit pul emas.

## Texnik qarorlar
1. `balance_minutes` daqiqalarda saqlanadi (30/45/90 daqiqalik yordamlar aniq hisoblanadi).
2. `transactions` — har bir kredit harakati tarixi. Balans va tarix `transaction.atomic()` + `select_for_update()` ichida yangilanadi.
3. `exchanges` faqat ikki tomon tasdiqlagandan so‘ng `completed` bo‘ladi; kredit bir marta (`idempotency_key`) o‘tkaziladi.
4. `AbstractUser` asosidagi `accounts.User` (email + phone unikal, rol: user / verified_user / moderator / admin).

## Nol kredit muammosi — 3 mexanizm
- Yordam berib kredit yig‘ish.
- Homiylik fondi (`POST /api/wallet/sponsorship/`).
- Boshlang‘ich 60 daqiqa (`STARTER_BONUS_MINUTES`).

## API xaritasi
| Yo‘nalish | Tavsif |
|---|---|
| `/api/auth/register|login|refresh|me|stats` | Autentifikatsiya (JWT) |
| `/api/profiles/me`, `/locations` | Profil va hududlar |
| `/api/skills/categories|list|my` | Kategoriya va ko‘nikmalar |
| `/api/offers/` | E’lonlar CRUD + qidiruv/filtr |
| `/api/requests/` (+ accept/reject/cancel) | Yordam so‘rovlari |
| `/api/exchanges/` (+ confirm/dispute) | Almashinuvlar |
| `/api/wallet/` (+ gift/sponsorship) | Vaqt banki |
| `/api/reviews/` (+ reports) | Baholar va shikoyatlar |
| `/api/notifications/` | Bildirishnomalar |
| `/api/auth/admin/*`, `/api/reviews/admin/*`, `/api/wallet/admin/*` | Admin panel |

## Keyingi qadamlar
PostgreSQL/PostGIS (docker-compose), SMS/email tasdiqlash, rasm yuklash, xarita qidiruvi, testlar, CI.
