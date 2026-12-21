# 5-amaliy ish — Tashqi API bilan ishlash va o'z REST API'ingizni yaratish

**Talaba:** Qurbonov Javlonbek
**Guruh:** 941-24
**Loyiha mavzusi:** Kichik biznes sayti — «Oltin Qaychi» sartaroshxonasi (Urganch)

## Ishga tushirish

Backend (server):

```
cd backend
npm install
node server.js
```

Server `http://localhost:3000` manzilida ishga tushadi. Tekshirish: brauzerda `http://localhost:3000/api/xizmatlar` ni oching.

Frontend: `frontend/index.html` ni Live Server yoki brauzer orqali oching. Katalog sahifasi ishlashi uchun backend yoqilgan bo'lishi kerak.

## Imkoniyatlar

- **api-sahifa.html** — ochiq REST Countries API (kalitsiz): davlat nomi bo'yicha qidiruv, yuklanish holati, xato xabarlari, natija kartalar ko'rinishida
- **backend** — Node.js + Express, ma'lumotlar `data.json` faylida saqlanadi (server qayta ishga tushsa ham yo'qolmaydi)
- **katalog.html** — xizmatlar o'z API'dan o'qiladi; qidiruv, filtr, saralash; yangi xizmat qo'shish formasi; «O'chirish» tugmasi; server o'chiq bo'lsa xato xabari

## Endpointlar

| Metod | URL | Tavsif | Javob kodlari |
|-------|-----|--------|---------------|
| GET | `/api/xizmatlar` | Barcha xizmatlar ro'yxati. `?q=matn` — nom va tavsif bo'yicha qidiruv | 200 |
| GET | `/api/xizmatlar/:id` | Bitta xizmatni olish | 200, 404 |
| POST | `/api/xizmatlar` | Yangi xizmat yaratish | 201, 400 |
| PUT | `/api/xizmatlar/:id` | Xizmatni to'liq yangilash | 200, 400, 404 |
| DELETE | `/api/xizmatlar/:id` | Xizmatni o'chirish | 200, 404 |

### POST va PUT tanasi (JSON)

| Maydon | Turi | Majburiy | Qoida |
|--------|------|----------|-------|
| nomi | matn | ha | bo'sh emas, 80 belgigacha |
| kategoriya | matn | ha | soch, soqol, kombo, bolalar, parvarish |
| narx | son | ha | musbat son |
| davomiylik | son | yo'q | musbat son (standart: 30) |
| mavjud | true/false | yo'q | standart: true |
| tavsif | matn | yo'q | 300 belgigacha |
| teglar | matnlar massivi | yo'q | standart: [] |
| rasm | matn | yo'q | standart: `rasmlar/<kategoriya>.svg` |

Xatolik javobi: `{ "xato": "xabar matni" }`

Misol (POST):

```
curl -X POST http://localhost:3000/api/xizmatlar -H "Content-Type: application/json" -d "{\"nomi\":\"Bolalar fade\",\"kategoriya\":\"bolalar\",\"narx\":45000}"
```

## Papkalar

```
amaliy-05/
├── frontend/   (index, katalog, api-sahifa, batafsil, aloqa, css, js, rasmlar)
├── backend/    (package.json, server.js, data.json)
├── .gitignore  (node_modules/)
└── README.md
```
