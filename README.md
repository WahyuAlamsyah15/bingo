# Bingo Online 2 Pemain

Game Bingo realtime 2 pemain memakai React, Vite, Tailwind CSS, dan Firebase Firestore.

## Setup lokal

1. Install dependency:

```bash
npm install
```

2. Salin `.env.example` menjadi `.env`, lalu isi kredensial Firebase dari Firebase Console.

3. Jalankan dev server:

```bash
npm run dev
```

## Deploy Railway

Project memakai `railway.json`. Railway akan menjalankan `npm run build`, lalu `npm run start`. Script start memakai static server Node ringan di `server.mjs` dan membaca port dari environment variable `PORT` yang di-inject Railway.

Tambahkan semua variable `VITE_FIREBASE_*` di Railway dashboard.

## Firestore Rules

Deploy `firestore.rules` ke Firebase project. Rules ini adalah baseline untuk room publik tanpa login, membatasi room maksimal 2 pemain, dan hanya mengizinkan winner berisi salah satu player room. Untuk proteksi penuh terhadap manipulasi client, gunakan Firebase Auth anonim atau Cloud Functions sebagai authoritative validator.
