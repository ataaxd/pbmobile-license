# PBMobile License Server

Starter backend Next.js untuk Vercel + MongoDB Atlas.

## Environment variables di Vercel
- `MONGODB_URI`: connection string Atlas (jangan commit ke GitHub).
- `MONGODB_DB`: `pbmobile_license`
- `JWT_SECRET`: random secret minimal 32 karakter.
- `ADMIN_USERNAME`: username admin.
- `ADMIN_PASSWORD_HASH`: bcrypt hash password admin.

Buat bcrypt hash lokal:
```bash
node -e "const b=require('bcryptjs'); console.log(b.hashSync('GANTI_PASSWORD_INI',12))"
```
Jangan gunakan password contoh. Jangan kirim URI, password, atau secret ke chat.

## Deploy
1. Upload isi folder ini ke repository GitHub.
2. Import repository di Vercel.
3. Tambahkan environment variables di Project Settings → Environment Variables.
4. Deploy, lalu buka `/api/health`.

## API awal
- `POST /api/license/activate` body JSON: `{"key":"PBH-...","hwid":"device-id"}`
- `POST /api/license/verify` body JSON: `{"token":"..."}`
- `POST /api/license/heartbeat` body JSON: `{"token":"..."}` (sama dengan verify)
- `POST /api/admin/login` body JSON: `{"username":"...","password":"..."}`
- `GET /api/admin/licenses` memakai cookie admin hasil login.
- `POST /api/admin/licenses` body JSON: `{"days":30,"count":1}` memakai cookie admin.

## Catatan penting sebelum mengganti endpoint APK
Ini backend starter, belum boleh langsung dipasang ke APK. Format request/response harus disesuaikan dengan implementasi LicenseChecker pada APK yang sebenarnya. Perlu audit alur aktivasi, verifikasi, HWID, dan format respons agar kompatibel. Tambahkan rate limiting, CSRF protection untuk UI admin, serta kebijakan heartbeat/online sebelum produksi.
