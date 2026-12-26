# BIR SOAT — Vaqt bilan yordam ber. Vaqt bilan yordam ol.

**BIR SOAT** — Toshkent shahridagi ijtimoiy vaqt banki. Bu yerda pul o‘rniga vaqt va ishonch ishlaydi: **60 daqiqa yordam = 1 vaqt krediti**.

## Asosiy g‘oya

BIR SOAT odamlarga bilim, ko‘nikma va kundalik yordamni bir-biriga ulashish imkonini beradi. Sarflangan har bir daqiqa vaqt kreditiga aylanadi va keyin kerakli yordamga almashtiriladi.

- Vaqt kreditlari pul emas, sotilmaydi va pulga almashtirilmaydi.
- Kredit faqat ikki tomon yordam yakunlanganini tasdiqlagandan so‘ng o‘tkaziladi.
- Platforma 18+ mustaqil foydalanuvchilar uchun mo‘ljallangan.

## Qanday ishlaydi

1. **Ro‘yxatdan o‘tish** — yangi a’zo 60 daqiqa boshlang‘ich kredit oladi.
2. **Taklif yoki qidiruv** — yordam e’lonini joylash yoki Toshkent tumanlari bo‘yicha kerakli yordamni topish.
3. **So‘rov** — mos taklifga yordam so‘rovi yuborish va kelishilgan vaqtni belgilash.
4. **Tasdiq, kredit va baho** — yordamdan keyin ikki tomon tasdiqlaydi, kredit atomar tarzda o‘tkaziladi, so‘ng 1–5 yulduzli baho qoldiriladi.

## Asosiy imkoniyatlar va sahifalar

| Sahifa | Vazifasi |
| --- | --- |
| `/` | Bosh sahifa, qidiruv va platforma haqida qisqa ma’lumot |
| `/offers` | Yordam takliflarini qidirish va filtrlash |
| `/offers/new` | Yangi yordam taklifini joylash |
| `/exchanges` | So‘rovlar, faol almashinuvlar va tasdiqlash |
| `/wallet` | Vaqt banki, balans va tranzaksiyalar |

Qo‘shimcha imkoniyatlar:

- UZ / RU / EN tillari
- JWT orqali kirish va ro‘yxatdan o‘tish
- Profil, bildirishnomalar va ochiq foydalanuvchi sahifalari
- Toshkent tumanlari xaritasi

## Texnologiyalar

- **Frontend:** Next.js, Tailwind CSS, Framer Motion
- **Backend:** Django REST Framework, JWT
- **Ma’lumotlar bazasi:** lokal muhitda SQLite, productionda PostgreSQL

## Lokal ishga tushirish

### 1. Backend (Django REST API)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py seed_bir_soat
python manage.py runserver
```

Backend: [http://127.0.0.1:8000](http://127.0.0.1:8000)

Lokal ishda `.env` ichida `DEBUG=True` qoldiring. `DATABASE_URL` bo‘lmasa, SQLite ishlatiladi.

### 2. Frontend (Next.js)

```powershell
cd frontend
copy .env.example .env.local
npm install
npm run dev
```

Frontend: [http://localhost:3000](http://localhost:3000)

`NEXT_PUBLIC_API_URL` lokal uchun `http://127.0.0.1:8000/api` bo‘lishi kerak.

## Demo hisoblar

| Rol | Email | Parol |
| --- | --- | --- |
| Administrator | `admin@birsoat.uz` | `Admin1234!` |
| Tasdiqlangan yordamchi | `aziz@birsoat.uz` | `Demo1234!` |
| Foydalanuvchi | `madina@birsoat.uz` | `Demo1234!` |
| Talaba | `jasur@birsoat.uz` | `Demo1234!` |

## Jonli sayt (Live Demo)

Hozircha joylashtirilmagan. Deploydan keyin havolalarni shu yerga yozing:

- **Frontend (Vercel):** `PASTE_VERCEL_FRONTEND_URL_HERE`
- **API (Render):** `PASTE_RENDER_API_URL_HERE`

### Vercel (frontend)

1. Root Directory: `frontend`
2. Environment variable: `NEXT_PUBLIC_API_URL=https://your-backend.onrender.com/api`

### Render (backend)

1. Root Directory: `backend`
2. Build Command: `bash build.sh`
3. Start Command: `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`
4. Environment: `SECRET_KEY`, `DEBUG=False`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`, `DATABASE_URL`

## Muallif

**Rayxona Abdikulova**  
GitHub: [https://github.com/rayxonaabdikulova](https://github.com/rayxonaabdikulova)
