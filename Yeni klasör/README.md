# AI Platform — Faz 1: Temel Altyapı

ChatGPT seviyesinde bir AI SaaS platformunun temelini oluşturan Faz 1 tamamlandı:
Next.js 15 + Supabase Auth + Prisma + Landing Page.

## İçerik

- **Landing Page**: Hero (canlı sohbet demosu), Özellikler, Fiyatlandırma, SSS, Footer
- **Auth**: Email/şifre girişi, Google OAuth, şifre sıfırlama, email doğrulama
- **Veritabanı**: Prisma şeması (Users, Chats, Messages, Subscriptions, Usage, UploadedFile)
- **Güvenlik**: Route koruması (middleware), güvenlik header'ları, admin e-posta kontrolü
- **Tasarım sistemi**: Koyu tema, cam efekti (glassmorphism), mor/turkuaz gradyan kimliği

## Kurulum

### 1. Bağımlılıkları yükle

```bash
npm install
```

### 2. Supabase projesi oluştur

1. [supabase.com](https://supabase.com) üzerinde yeni proje oluşturun.
2. **Authentication → Providers** kısmından **Google** sağlayıcısını açın, Google Cloud Console'dan aldığınız Client ID/Secret'i girin.
3. **Authentication → URL Configuration** kısmına şunları ekleyin:
   - Site URL: `http://localhost:3000` (prod'da gerçek domain)
   - Redirect URLs: `http://localhost:3000/auth/callback`, `http://localhost:3000/auth/confirm`
4. **Authentication → Email Templates** kısmında "Confirm signup" şablonundaki linki
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup` olacak şekilde güncelleyin.
5. Project Settings → API kısmından `URL`, `anon key`, `service_role key` değerlerini alın.
6. Project Settings → Database kısmından bağlantı stringlerini (`pgbouncer` ve `direct`) alın.

### 3. Ortam değişkenlerini ayarla

```bash
cp .env.example .env.local
```

`.env.local` içindeki Supabase, veritabanı ve `NEXT_PUBLIC_APP_NAME` değerlerini doldurun.
(Mistral, Paddle, Resend anahtarları Faz 2/3'te kullanılacak — şimdilik boş bırakabilirsiniz.)

### 4. Veritabanı şemasını uygula

```bash
npx prisma generate
npx prisma db push
```

### 5. Geliştirme sunucusunu başlat

```bash
npm run dev
```

`http://localhost:3000` adresinde landing page'i, `/register` ile kayıt akışını test edebilirsiniz.

## Klasör Yapısı

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   └── reset-password/page.tsx
│   ├── auth/
│   │   ├── callback/route.ts      # Google OAuth dönüşü
│   │   └── confirm/route.ts       # Email doğrulama
│   ├── dashboard/page.tsx         # Faz 2'de genişleyecek
│   ├── layout.tsx
│   ├── page.tsx                   # Landing page
│   ├── not-found.tsx
│   └── globals.css
├── components/
│   ├── auth/                      # Auth formları
│   ├── landing/                   # Landing page bölümleri
│   └── ui/                        # shadcn/ui bileşenleri
├── lib/
│   ├── actions/auth.ts            # Server actions
│   ├── supabase/                  # client, server, middleware
│   ├── validations/auth.ts        # Zod şemaları
│   ├── prisma.ts
│   └── utils.ts
└── middleware.ts
prisma/
└── schema.prisma
```

## Sırada: Faz 2

- ChatGPT tarzı dashboard (sol menü, sohbet geçmişi, yeniden adlandırma/silme)
- Mistral AI streaming entegrasyonu (server-side, conversation memory)
- Markdown + kod renklendirme + kopyalama
- Mesaj düzenleme / yeniden oluşturma
