# Panduan Setup Server Dev / Staging (`dev.ranahmenulis.com`)

Dokumen ini menjadi acuan penyiapan lingkungan development & staging untuk pengerjaan revisi besar pasca-BAST v1.0 (**Writing Challenge**, **Writing Class**, dan opsional **Writing Review**) agar produksi (`www.ranahmenulis.com`) dan database produksi (`hejuhznagqeayrmautqh`) tetap terisolasi penuh.

## 1. Alur Git Branch

| Branch | Tujuan | Deployment | Database |
| :--- | :--- | :--- | :--- |
| `main` | Produksi stabil (tag baseline: `v1.0.0-mvp`) | `https://www.ranahmenulis.com` | Supabase Prod (`hejuhznagqeayrmautqh`) |
| `develop` | Integrasi & UAT Staging Fase 2 | `https://dev.ranahmenulis.com` | Supabase Staging (`ranahmenulis-dev`) |
| `feat/*` | Pengerjaan per modul (PR ke `develop`) | Local / Preview PR | Supabase Local (`npx supabase start`) |

Urutan branch fitur yang direkomendasikan dari `develop`:
1. `feat/cleanup-legacy-projects` — hapus/arsipkan alur Solo, Antologi, Lomba.
2. `feat/writing-challenge` — Writing Challenge (Phase 1 MVP).
3. `feat/writing-class` — Writing Class LMS (Phase 1 MVP).
4. `feat/writing-review` — *(jika dikonfirmasi client masuk batch ini)*.

---

## 2. Penyiapan Supabase Staging (`ranahmenulis-dev`)

1. Buat project baru di Supabase Dashboard (Free Tier mendukung hingga 2 project aktif per organisasi):
   - **Name:** `ranahmenulis-dev`
   - **Region:** samakan dengan produksi (mis. Singapore `ap-southeast-1`).
2. Terapkan seluruh migrasi baseline `0001`–`0030` ke project staging:
   ```powershell
   npx supabase link --project-ref <STAGING_PROJECT_REF>
   npx supabase db push
   ```
   *(Jangan lupa unlink atau cek `supabase/.temp/project-ref` sebelum menjalankan perintah CLI agar tidak salah target ke produksi).*
3. Di **Supabase Staging → Authentication → URL Configuration**:
   - **Site URL:** `https://dev.ranahmenulis.com`
   - **Redirect URLs:** tambahkan `https://dev.ranahmenulis.com/**` dan `http://localhost:3000/**`.
4. Di **Supabase Staging → Authentication → Providers → Google**:
   - Aktifkan Google Provider dan isi `Client ID` + `Client Secret` yang sama (atau khusus staging).
5. *(Opsional untuk QA cepat)* Di **Authentication → Providers → Email**, dapat menonaktifkan *Confirm email* khusus di staging, atau pasang Custom SMTP Resend seperti produksi.

---

## 3. Penyiapan Vercel & Subdomain `dev.ranahmenulis.com`

1. Di **Vercel Dashboard → Project `ranah-menulis` → Settings → Domains**:
   - Tambahkan domain `dev.ranahmenulis.com`.
   - Pada opsi **Git Branch**, arahkan khusus ke branch **`develop`** (bukan `main`).
2. Di DNS provider domain `ranahmenulis.com`, tambahkan record:
   - **Type:** `CNAME`
   - **Name:** `dev`
   - **Value:** `cname.vercel-dns.com`
3. Di **Vercel Dashboard → Settings → Environment Variables**, tambahkan variabel dengan **Scope: Preview → Branch `develop`** (pastikan TIDAK menimpa scope Production):
   - `NEXT_PUBLIC_SUPABASE_URL` = URL project `ranahmenulis-dev`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = publishable key `ranahmenulis-dev`
   - `SUPABASE_SECRET_KEY` = secret key `ranahmenulis-dev`
   - `NEXT_PUBLIC_SITE_URL` = `https://dev.ranahmenulis.com`
   - `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`
   - `RESEND_API_KEY` & `RESEND_FROM_EMAIL` *(opsional di staging)*
   - `CRON_SECRET` = token acak (mis. `openssl rand -hex 32`)
   - `MEDIA_STREAM_*` *(diisi setelah provider video/audio Writing Class diputuskan client)*

> **Proteksi SEO:** `next.config.ts` otomatis menambahkan header `X-Robots-Tag: noindex, nofollow` pada deployment non-produksi (`VERCEL_ENV !== "production"` atau host `dev.*`/`staging.*`), sehingga `dev.ranahmenulis.com` tidak terindeks mesin pencari.

---

## 4. Google Cloud Console (OAuth Staging)

Di **Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client ID**:
- Tambahkan ke **Authorized JavaScript origins**:
  - `https://dev.ranahmenulis.com`
- Tambahkan ke **Authorized redirect URIs**:
  - `https://dev.ranahmenulis.com/api/auth/google/callback`
  - `https://<STAGING_PROJECT_REF>.supabase.co/auth/v1/callback`

---

## 5. Checklist Verifikasi Server Dev

- [ ] `https://dev.ranahmenulis.com` aktif dengan HTTPS dan menampilkan build dari branch `develop`.
- [ ] Response header memuat `X-Robots-Tag: noindex, nofollow`.
- [ ] Daftar/Masuk email & Login Google di `dev.ranahmenulis.com` mengarah ke `/beranda` di `dev.ranahmenulis.com` (tidak loncat ke `www.ranahmenulis.com`).
- [ ] Data uji yang dibuat di `dev.ranahmenulis.com` hanya masuk ke database `ranahmenulis-dev` dan tidak muncul di produksi.
