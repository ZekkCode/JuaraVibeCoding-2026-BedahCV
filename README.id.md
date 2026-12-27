<div align="center">
  <img src="public/icon.svg" width="88" height="88" alt="Logo Bedah & Solusi CV" />
  <h1>Bedah & Solusi CV</h1>
  <p><strong>Unggah CV. Rekruter AI menunjukkan apa yang kurang, dengan sopan atau tidak, lalu menulis ulang kalimat yang lemah.</strong></p>
  <p><a href="README.md">English</a> | Bahasa Indonesia</p>
</div>

![Halaman utama](screenshots/landing.png)

Dibuat untuk hackathon **Juara Vibe Coding 2026**, untuk lulusan baru yang CV-nya sering gugur sebelum dibaca orang.

## Fitur

- **Tiga gaya bahasa**: formal, ramah, atau sarkastis.
- **Empat kurator**: eksekutif, inovator, analis, atau generalis.
- **Tiga perbaikan nyata** per CV: kalimat asli, kritiknya, dan tulisan ulang dengan metode STAR.
- **Mode ATS atau kreatif.**
- **Riwayat skor** untuk membandingkan versi CV.
- **Bahasa Indonesia dan Inggris**, mode terang dan gelap.

Angka pada saran perbaikan hanya contoh. Ganti dengan hasil kerjamu yang sebenarnya.

## Menjalankan

Siapkan Node.js 20 atau lebih baru dan [kunci API Gemini](https://aistudio.google.com/apikey) gratis.

```bash
git clone https://github.com/ZekkCode/JuaraVibeCoding-2026-BedahCV.git
cd JuaraVibeCoding-2026-BedahCV
npm install
cp .env.example .env.local   # lalu isi GEMINI_API_KEY
npm run dev
```

Buka <http://localhost:3000>.

Akun dan riwayat masih berupa demo yang tersimpan di browser, dan CV dikirim ke Gemini API milik Google untuk dinilai.

## Ikut berkontribusi

Ide dan pull request diterima dengan senang hati. Jalankan `npm run build` sebelum membuka pull request.

## Lisensi

[MIT](LICENSE). Dikelola oleh [Zakaria Mujur Prasetyo](https://github.com/ZekkCode).
