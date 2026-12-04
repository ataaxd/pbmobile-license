# Dashboard admin PBMobile

Setelah commit dan deploy, buka `/admin`.

Fitur:
- Login memakai `ADMIN_USERNAME` dan `ADMIN_PASSWORD_HASH` yang sudah diatur di Vercel.
- Generate 1–50 key dengan durasi 1–3650 hari.
- Daftar key, status, HWID, tanggal kedaluwarsa, dan last seen.
- Reset HWID, revoke, dan pulihkan lisensi yang belum expired.
- Statistik dan daftar perangkat terbaru refresh setiap 15 detik.

Status online dihitung dari `lastSeenAt` dalam 2 menit terakhir. Aplikasi klien harus memanggil endpoint heartbeat secara berkala agar indikator online bermakna. Endpoint heartbeat saat ini memakai verifikasi token dan memperbarui `lastSeenAt`.

Catatan keamanan: admin API dilindungi cookie JWT HttpOnly dan role admin. Gunakan HTTPS (Vercel), password admin kuat, dan jangan commit `.env` atau connection string. Sebelum APK diarahkan ke server ini, cocokkan request/response dan kebijakan HWID dengan implementasi LicenseChecker APK.
