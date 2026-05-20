# 🚀 Developer Portfolio

> Modern, full-stack developer portfolio built with **Next.js 14**, **Firebase**, and **Cloudinary** — with a powerful admin panel for content management.

![Tech Stack](https://img.shields.io/badge/Next.js-14-black) ![Firebase](https://img.shields.io/badge/Firebase-10-orange) ![Cloudinary](https://img.shields.io/badge/Cloudinary-2-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-3-cyan)

---

## ✨ Features

### Public Portfolio
- 🎨 Stunning dark-themed UI with custom animations (Framer Motion)
- 📱 Fully responsive across all devices
- ⚡ Lightning-fast with Next.js App Router & Server Components
- 🔍 SEO optimized with metadata & Open Graph
- 📬 Contact form with Firebase storage

### Admin Panel (`/admin`)
- 🔐 Secure Firebase Authentication (email/password)
- 📁 **Projects** — Create, edit, publish/unpublish, delete
- 👤 **About** — Bio, skills, experience, education, social links
- 🖼️ **Media Library** — Cloudinary-powered drag-and-drop upload
- 💬 **Messages** — Read, star, reply to contact form submissions
- 📊 **Dashboard** — Stats overview and quick actions

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Auth | Firebase Authentication |
| Database | Firestore |
| Media | Cloudinary |
| Deployment | Vercel |
| Version Control | GitHub |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx                  # Public portfolio homepage
│   ├── projects/page.tsx         # All projects listing
│   ├── admin/
│   │   ├── layout.tsx            # Admin layout + sidebar
│   │   ├── login/page.tsx        # Admin login
│   │   ├── dashboard/page.tsx    # Dashboard overview
│   │   ├── projects/
│   │   │   ├── page.tsx          # Projects list
│   │   │   └── [id]/page.tsx     # Create/edit project
│   │   ├── about/page.tsx        # About page editor
│   │   ├── media/page.tsx        # Media library
│   │   └── messages/page.tsx     # Messages inbox
│   └── api/
│       ├── projects/             # Projects CRUD API
│       ├── about/                # About data API
│       ├── upload/               # Cloudinary upload API
│       ├── messages/             # Contact messages API
│       └── admin/stats/          # Dashboard stats API
├── components/                   # Reusable components
├── hooks/
│   ├── useAuth.ts                # Firebase auth hook
│   └── useProjects.ts            # Projects data hook
├── lib/
│   ├── firebase.ts               # Firebase client config
│   ├── firebase-admin.ts         # Firebase Admin SDK
│   ├── cloudinary.ts             # Cloudinary config & helpers
│   ├── auth.ts                   # API auth middleware
│   └── utils.ts                  # Utility functions
├── types/index.ts                # TypeScript types
└── styles/globals.css            # Global styles
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Firebase project
- Cloudinary account
- Git

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/developer-portfolio.git
cd developer-portfolio
npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Authentication** → Email/Password sign-in
4. Create a user account for yourself (the admin)
5. Enable **Firestore Database** → Start in production mode
6. Add Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Public read for portfolio data
    match /projects/{id} {
      allow read: if resource.data.status == 'published';
      allow write: if request.auth != null;
    }
    match /about/{id} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    // Messages: anyone can write, only auth can read
    match /messages/{id} {
      allow create: if true;
      allow read, update, delete: if request.auth != null;
    }
  }
}
```

7. Go to **Project Settings** → **Service Accounts** → Generate new private key
8. Note your web app config keys

### 3. Cloudinary Setup

1. Sign up at [Cloudinary](https://cloudinary.com/)
2. Get your **Cloud Name**, **API Key**, **API Secret** from the dashboard
3. Create a folder called `portfolio` in your Media Library

### 4. Environment Variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```env
# Firebase Client
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...

# Firebase Admin (from service account JSON)
FIREBASE_ADMIN_PROJECT_ID=...
FIREBASE_ADMIN_CLIENT_EMAIL=...
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# Admin
ADMIN_EMAIL=your@email.com
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — your portfolio is live!

Admin panel: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

---

## 📦 Deployment (Vercel)

### Option A: Vercel CLI

```bash
npm i -g vercel
vercel login
vercel
```

### Option B: GitHub Integration

1. Push your code to GitHub:
```bash
git init
git add .
git commit -m "🚀 Initial portfolio setup"
git remote add origin https://github.com/YOUR_USERNAME/developer-portfolio.git
git push -u origin main
```

2. Go to [vercel.com](https://vercel.com) → Import your GitHub repo
3. Add all environment variables from `.env.local`
4. Click **Deploy** 🚀

### Important: Firebase Private Key on Vercel
When adding `FIREBASE_ADMIN_PRIVATE_KEY` to Vercel, paste the **entire value** including the `-----BEGIN PRIVATE KEY-----` header, with actual newlines (not `\n`).

---

## 🎨 Customization

### Colors & Fonts
Edit `tailwind.config.ts` and `src/styles/globals.css`:
- Primary accent: `#E8FF00` (neon yellow)
- Background: `#0D0D0D` (near-black)
- Fonts: DM Serif Display + Instrument Sans + DM Mono

### Content
All content is managed through the admin panel at `/admin`. No code changes needed!

### Adding New Sections
1. Add a new page under `src/app/admin/`
2. Add the API route under `src/app/api/`
3. Add the nav link in `src/app/admin/layout.tsx`

---

## 🔒 Security

- API routes are protected with Firebase ID token verification
- Only `ADMIN_EMAIL` can access admin functionality
- Firestore rules enforce data access policies
- No sensitive keys exposed to the client

---

## 📝 License

MIT — free to use and customize for your own portfolio.

---

**Built with ❤️ using Next.js, Firebase & Cloudinary**
