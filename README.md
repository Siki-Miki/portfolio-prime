<div align="center">

<img src="public/logo.webp" width="128" alt="Portfolio Prime logo" />

# Portfolio Prime

**A multilingual, animated developer portfolio** — four languages, full RTL support, zero-flash dark mode, and motion that respects your preferences.

[![Live Demo](https://img.shields.io/badge/Live_Demo-1D4ED8?style=for-the-badge&logo=githubpages&logoColor=white)](https://siki-miki.github.io/portfolio-prime/)

[![React 19](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=000)](https://react.dev)
[![TypeScript 5.9](https://img.shields.io/badge/TypeScript_5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite 7](https://img.shields.io/badge/Vite_7-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS 3.4](https://img.shields.io/badge/Tailwind_CSS_3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![GSAP 3.15](https://img.shields.io/badge/GSAP_3.15-0AE448?style=for-the-badge&logoColor=white)](https://gsap.com)
[![i18next 26](https://img.shields.io/badge/i18next_26-26A19C?style=for-the-badge)](https://www.i18next.com)
[![pnpm 12](https://img.shields.io/badge/pnpm_12-F69220?style=for-the-badge&logo=pnpm&logoColor=white)](https://pnpm.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge)](LICENSE)

**English** · [العربية](#النسخة-العربية)

</div>

---

## English

### Contents

- ✨ [Features](#features)
- 🧱 [Tech Stack](#tech-stack)
- 📂 [Project Structure](#project-structure)
- 🚀 [Getting Started](#getting-started)
- 🔐 [Environment Variables](#environment-variables)
- 📜 [Scripts](#scripts)
- 🌍 [Internationalization (i18n)](#internationalization-i18n)
- 🎨 [Theming](#theming)
- ♿ [Accessibility](#accessibility)
- 📦 [Deployment](#deployment)
- 👤 [Author](#author)
- 📄 [License](#license)

### Features

- **🌍 Four languages** — English, العربية, Русский, 日本語 — with automatic `dir`/`lang` switching and full RTL layout for Arabic.
- **🌗 Zero-flash theming** — an inline script in `index.html` applies the stored theme *before first paint*; the hook falls back to the OS preference and persists every choice.
- **✨ GSAP everywhere** — hero entrance timeline, scroll-triggered reveals (`ScrollTrigger`), rolling stat counters, and a self-drawing timeline.
- **🪐 3D holographic particle globe** — 140 particles on a Fibonacci lattice, rendered on `<canvas>` with depth-based opacity and mouse-driven rotation.
- **⌨️ Typing effect** in the hero, driven straight from the i18n name string.
- **♿ Accessibility first** — `prefers-reduced-motion` respected everywhere (static particle frame, animations skipped, global CSS kill-switch), `aria-label`s on all icon-only controls, semantic landmarks, labeled inputs, `role="alert"` form errors.
- **📮 Web3Forms contact form** — the access key lives only in `.env`; submissions fail gracefully with a localized error message.
- **📱 Fully responsive** — mobile menu, adaptive grids, fluid typography.
- **🔒 Clean by construction** — strict TypeScript inside the build (`tsc -b`), flat ESLint config, zero lint/type errors, no secrets in the repo.

### Tech Stack

| Technology | Role |
| --- | --- |
| [React 19](https://react.dev) | UI runtime |
| [TypeScript 5.9](https://www.typescriptlang.org) | Types (strict mode) |
| [Vite 7](https://vite.dev) | Dev server & bundler |
| [Tailwind CSS 3.4](https://tailwindcss.com) | Styling + design tokens |
| [GSAP 3.15 + ScrollTrigger](https://gsap.com) | Animations |
| [i18next 26 + react-i18next 17](https://www.i18next.com) | Internationalization & RTL |
| [lucide-react](https://lucide.dev) | Icons |
| [pnpm 12](https://pnpm.io) | Package manager |

### Project Structure

```text
portfolio-prime/
├── .github/
│   └── workflows/
│       └── deploy.yml             # GitHub Actions: build + deploy to Pages
├── public/                        # Static assets
│   ├── logo.webp                  # Favicon + header logo
│   └── project-{1..4}.webp        # Project card images
├── src/
│   ├── sections/                  # One self-contained component per page section
│   │   ├── Navbar.tsx             # Nav, language switcher, theme toggle, mobile menu
│   │   ├── Hero.tsx               # Typing effect, CTA, social links
│   │   ├── About.tsx              # Bio, rolling stats, animated timeline
│   │   ├── Projects.tsx           # Data-driven project grid (reads i18n objects)
│   │   ├── Contact.tsx            # Web3Forms form + social links
│   │   ├── Footer.tsx             # Footer
│   │   └── useHeroAnimations.ts   # GSAP entrance + canvas particle globe
│   ├── hooks/
│   │   └── useTheme.ts            # light/dark state: stored → system → default
│   ├── locales/                   # Translation resources (source of all copy)
│   │   ├── en.json                # Reference language
│   │   ├── ar.json                # RTL
│   │   ├── ru.json
│   │   └── ja.json
│   ├── i18n.ts                    # i18next setup + dir/lang sync
│   ├── index.css                  # Tailwind layers, CSS variables, a11y rules
│   ├── App.tsx                    # Section composition
│   └── main.tsx                   # Entry point
├── .env.example                   # Environment template (committed; .env is not)
├── eslint.config.js               # Flat ESLint config
├── index.html                     # Inline no-flash theme script
├── tailwind.config.js             # darkMode: ['class'] + token mapping
├── tsconfig*.json                 # Strict TS, project references
├── vite.config.ts                 # React plugin, @ alias, GitHub Pages base
├── LICENSE
└── README.md
```

### Getting Started

**Requirements:** [Node.js 20.19+](https://nodejs.org) and pnpm 12 (enabled automatically via `corepack` from the `packageManager` field).

```bash
# 1. Enable pnpm
corepack enable

# 2. Clone and install
git clone https://github.com/Siki-Miki/portfolio-prime.git
cd portfolio-prime
pnpm install

# 3. Configure the contact form
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
#    → edit .env and paste your Web3Forms access key

# 4. Run
pnpm dev                    # → http://localhost:3000
```

### Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_WEB3FORMS_ACCESS_KEY` | For the contact form | Get a free access key at [web3forms.com](https://web3forms.com) |

> The site runs fine without it — the form just shows a localized error on submit.
> `.env` is git-ignored; only `.env.example` is committed, and it contains a placeholder.

### Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Dev server on port **3000** |
| `pnpm build` | Type-check (`tsc -b`) then production build (`vite build`) |
| `pnpm typecheck` | TypeScript check only (`tsc -b --noEmit`) |
| `pnpm lint` | ESLint across the whole project |
| `pnpm preview` | Serve the production build locally |

### Internationalization (i18n)

**How it works**

- All copy — including the project list and the about timeline — lives in `src/locales/{en,ar,ru,ja}.json`; components read it via `t()`.
- `src/i18n.ts` registers `supportedLngs: ['en', 'ar', 'ru', 'ja']` with English fallback, and persists the choice in `localStorage`.
- On every change, `document.documentElement` gets the right `lang` **and** `dir` (`rtl` for Arabic) automatically — layouts and the timeline flip accordingly.

**Adding a language**

1. Create `src/locales/<code>.json`, mirroring every key in `en.json`.
2. Register it in `src/i18n.ts`: import the file, add it to `resources` and `supportedLngs`.
3. Add the code to the two language arrays in `src/sections/Navbar.tsx` (desktop + mobile switcher).
4. Add its native label under the `lang` key in every locale file.
5. For RTL languages, extend the `dir` condition in `src/i18n.ts`.

### Theming

- Design tokens are CSS variables in `src/index.css`: `:root` (light) and `.dark` (dark), mapped through `tailwind.config.js` with `darkMode: ['class']`.
- `useTheme` resolves: stored choice → OS `prefers-color-scheme` → default, applies the class to `<html>`, and persists every change.
- **No flash:** the inline script in `index.html` re-applies the stored theme class before the first paint, so returning visitors never see the wrong theme.

### Accessibility

- **Reduced motion:** with `prefers-reduced-motion: reduce`, the hero entrance and typing effect are skipped, the particle globe renders a single static frame, and a global CSS rule neutralizes remaining animations/transitions and smooth scrolling.
- Icon-only controls (social links, theme toggle, mobile menu) carry `aria-label`s.
- Semantic landmarks (`nav`/`main`/`section`/`footer`), labeled form fields, and form errors announced via `role="alert"`.

### Deployment

- The build targets a **GitHub Pages project site**: `base: '/portfolio-prime/'` in `vite.config.ts`.
- Every push to `main` (or a manual run) triggers `.github/workflows/deploy.yml`, which installs dependencies with pnpm, runs `pnpm build`, and deploys `dist/` to GitHub Pages using the official Pages actions.
- One-time GitHub setup:
  1. **Settings → Pages → Build and deployment → Source:** select **GitHub Actions**.
  2. **Settings → Secrets and variables → Actions:** add `VITE_WEB3FORMS_ACCESS_KEY` (required for the contact form).
- Deploying to a *user* site instead (`<user>.github.io` repo)? Change `base` to `'/'`.

### Author

[![GitHub](https://img.shields.io/badge/GitHub-Siki--Miki-181717?style=flat-square&logo=github)](https://github.com/Siki-Miki)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/ali-abboud-228578409/)
[![X](https://img.shields.io/badge/X-black?style=flat-square&logo=x&logoColor=white)](https://x.com/alicoo_abboud)

### License

Released under the **MIT License** — see [LICENSE](LICENSE).
Copyright © 2026 SikiMiki.

---

## النسخة العربية

> هذا القسم مرآة كاملة للنسخة الإنجليزية أعلاه.

### المحتويات

- ✨ [الميزات](#الميزات)
- 🧱 [التقنيات](#التقنيات)
- 📂 [بنية المشروع](#بنية-المشروع)
- 🚀 [البدء السريع](#البدء-السريع)
- 🔐 [متغيرات البيئة](#متغيرات-البيئة)
- 📜 [الأوامر](#الأوامر)
- 🌍 [الترجمة (i18n)](#الترجمة-i18n)
- 🎨 [الثيم](#الثيم)
- ♿ [إمكانية الوصول](#إمكانية-الوصول)
- 📦 [النشر](#النشر)
- 👤 [التواصل](#التواصل)
- 📄 [الترخيص](#الترخيص)

### الميزات

- **🌍 أربع لغات** — English · العربية · Русский · 日本語 — مع تبديل تلقائي لـ `lang` و`dir` ودعم RTL كامل للعربية.
- **🌗 ثيم بدون وميض** — سكربت مضمّن في `index.html` يطبّق الثيم المخزّن *قبل أول رسم*؛ والهوك يرجع لتفضيل النظام عند غياب الاختيار ويحفظ كل تغيير.
- **✨ GSAP في كل مكان** — خط زمني لدخول الـ Hero، ظهور عند التمرير عبر `ScrollTrigger`، عدادات متحركة، وخط زمني يرسم نفسه عند الوصول إليه.
- **🪐 كرة جزيئات ثلاثية الأبعاد** — 140 جزيئاً على شبكة فيبوناتشي، مرسومة على `<canvas>` بشفافية حسب العمق ودوران يستجيب للماوس.
- **⌨️ تأثير كتابة** في الـ Hero مباشرة من نص الاسم المترجم.
- **♿ إمكانية الوصول أولاً** — احترام `prefers-reduced-motion` في كل شيء (إطار ثابت للجزيئات، تخطي الحركات، قاعدة CSS عامة)، `aria-label` على كل عنصر أيقوني، وسوم دلالية، حقول موسومة، وأخطاء النموذج عبر `role="alert"`.
- **📮 نموذج تواصل عبر Web3Forms** — مفتاح الوصول في `.env` فقط؛ وأي فشل في الإرسال يظهر برسالة خطأ مترجمة.
- **📱 متجاوب بالكامل** — قائمة موبايل، شبكات متكيفة، وخطوط مرنة.
- **🔒 نظافة بالتصميم** — TypeScript صارم داخل البناء (`tsc -b`)، إعداد ESLint مسطّح، صفر أخطاء lint وأنواع، ولا أسرار في المستودع.

### التقنيات

| التقنية | الدور |
| --- | --- |
| [React 19](https://react.dev) | واجهة المستخدم |
| [TypeScript 5.9](https://www.typescriptlang.org) | أنواع صارمة |
| [Vite 7](https://vite.dev) | خادم التطوير والبناء |
| [Tailwind CSS 3.4](https://tailwindcss.com) | التنسيق ورموز التصميم |
| [GSAP 3.15 + ScrollTrigger](https://gsap.com) | الحركات |
| [i18next 26 + react-i18next 17](https://www.i18next.com) | الترجمة ودعم RTL |
| [lucide-react](https://lucide.dev) | الأيقونات |
| [pnpm 12](https://pnpm.io) | مدير الحزم |

### بنية المشروع

```text
portfolio-prime/
├── .github/
│   └── workflows/
│       └── deploy.yml             # GitHub Actions: بناء ونشر إلى Pages
├── public/                        # الأصول الثابتة
│   ├── logo.webp                  # أيقونة الموقع + شعار الهيدر
│   └── project-{1..4}.webp        # صور بطاقات المشاريع
├── src/
│   ├── sections/                  # مكوّن مستقل لكل قسم من الصفحة
│   │   ├── Navbar.tsx             # التنقل، مبدّل اللغات، زر الثيم، قائمة الموبايل
│   │   ├── Hero.tsx               # تأثير الكتابة، أزرار الدعوة، الروابط الاجتماعية
│   │   ├── About.tsx              # نبذة، عدادات متحركة، خط زمني
│   │   ├── Projects.tsx           # شبكة مشاريع تعتمد بيانات i18n
│   │   ├── Contact.tsx            # نموذج Web3Forms + روابط اجتماعية
│   │   ├── Footer.tsx             # التذييل
│   │   └── useHeroAnimations.ts   # دخول GSAP + كرة الجزيئات على canvas
│   ├── hooks/
│   │   └── useTheme.ts            # حالة الثيم: مخزّن ← نظام ← افتراضي
│   ├── locales/                   # ملفات الترجمة (مصدر كل النصوص)
│   │   ├── en.json                # اللغة المرجعية
│   │   ├── ar.json                # RTL
│   │   ├── ru.json
│   │   └── ja.json
│   ├── i18n.ts                    # إعداد i18next + مزامنة dir/lang
│   ├── index.css                  # طبقات Tailwind، متغيرات CSS، قواعد الوصول
│   ├── App.tsx                    # تركيب الأقسام
│   └── main.tsx                   # نقطة الدخول
├── .env.example                   # قالب البيئة (مُرفَع؛ أما .env فلا)
├── eslint.config.js               # إعداد ESLint مسطّح
├── index.html                     # سكربت الثيم المضمّن (منع الوميض)
├── tailwind.config.js             # darkMode: ['class'] + ربط الرموز
├── tsconfig*.json                 # TypeScript صارم بمراجع مشاريع
├── vite.config.ts                 # إضافة React، اختصار @، مسار GitHub Pages
├── LICENSE
└── README.md
```

### البدء السريع

**المتطلبات:** [Node.js 20.19+](https://nodejs.org) و pnpm 12 (يُفعَّل تلقائياً عبر `corepack` من حقل `packageManager`).

```bash
# 1. تفعيل pnpm
corepack enable

# 2. الاستنساخ والتثبيت
git clone https://github.com/Siki-Miki/portfolio-prime.git
cd portfolio-prime
pnpm install

# 3. إعداد نموذج التواصل
cp .env.example .env        # ويندوز PowerShell: Copy-Item .env.example .env
#    → عدّل .env والصق مفتاح Web3Forms الخاص بك

# 4. التشغيل
pnpm dev                    # → http://localhost:3000
```

### متغيرات البيئة

| المتغير | مطلوب | الوصف |
| --- | --- | --- |
| `VITE_WEB3FORMS_ACCESS_KEY` | لنموذج التواصل | مفتاح مجاني من [web3forms.com](https://web3forms.com) |

> الموقع يعمل بدونه — لكن النموذج سيعرض رسالة خطأ مترجمة عند الإرسال.
> ملف `.env` مستثنى من Git؛ المُرفَع هو `.env.example` فقط ويحوي قيمة وهمية.

### الأوامر

| الأمر | الوصف |
| --- | --- |
| `pnpm dev` | خادم التطوير على المنفذ **3000** |
| `pnpm build` | فحص الأنواع (`tsc -b`) ثم بناء الإنتاج (`vite build`) |
| `pnpm typecheck` | فحص TypeScript فقط (`tsc -b --noEmit`) |
| `pnpm lint` | ESLint على المشروع كاملاً |
| `pnpm preview` | معاينة نسخة الإنتاج محلياً |

### الترجمة (i18n)

**كيف تعمل؟**

- كل النصوص — بما فيها قائمة المشاريع والخط الزمني — موجودة في `src/locales/{en,ar,ru,ja}.json`، والمكوّنات تقرأها عبر `t()`.
- `src/i18n.ts` يسجّل `supportedLngs: ['en', 'ar', 'ru', 'ja']` مع الإنجليزية كخيار احتياطي، ويحفظ اللغة في `localStorage`.
- عند أي تغيير، يُحدَّث `lang` و`dir` على `<html>` تلقائياً (`rtl` للعربية) — وينقلب التخطيط والخط الزمني وفقاً لذلك.

**إضافة لغة جديدة**

1. أنشئ `src/locales/<code>.json` بنفس مفاتيح `en.json` حرفياً.
2. سجّلها في `src/i18n.ts`: استورد الملف وأضفه إلى `resources` و`supportedLngs`.
3. أضف الرمز إلى مصفوفتي اللغات في `src/sections/Navbar.tsx` (سطح المكتب + الموبايل).
4. أضف الاسم الأصلي للغة تحت مفتاح `lang` في كل ملف ترجمة.
5. للغات RTL: وسّع شرط `dir` في `src/i18n.ts`.

### الثيم

- رموز التصميم متغيرات CSS في `src/index.css`:‏ `:root` للفاتح و`.dark` للداكن، مربوطة عبر `tailwind.config.js` مع `darkMode: ['class']`.
- هوك `useTheme` يقرأ بالترتيب: الاختيار المخزّن ← تفضيل النظام ← الافتراضي، ثم يطبّق الكلاس على `<html>` ويحفظ كل تغيير.
- **بلا وميض:** السكربت المضمّن في `index.html` يعيد تطبيق الثيم المخزّن قبل أول رسم، فلا يرى الزائر العائد الثيم الخاطئ أبداً.

### إمكانية الوصول

- **تقليل الحركة:** عند تفعيل `prefers-reduced-motion: reduce` تُتخطى حركة دخول الـ Hero وتأثير الكتابة، وتُرسم كرة الجزيئات إطاراً واحداً ثابتاً، مع قاعدة CSS عامة توقف بقية الحركات والانتقالات والتمرير السلس.
- كل عنصر أيقوني (الروابط الاجتماعية، زر الثيم، قائمة الموبايل) يحمل `aria-label`.
- وسوم دلالية (`nav`/`main`/`section`/`footer`)، حقول موسومة، وأخطاء النموذج تُعلن عبر `role="alert"`.

### النشر

- البناء يستهدف **موقع مشروع على GitHub Pages**: `base: '/portfolio-prime/'` في `vite.config.ts`.
- كل push إلى `main` (أو تشغيل يدوي للـ workflow) يشغّل `.github/workflows/deploy.yml` الذي يثبّت الحزم عبر pnpm، ينفّذ `pnpm build`، ثم ينشر `dist/` على GitHub Pages باستخدام إجراءات Pages الرسمية.
- إعداد لمرة واحدة على GitHub:
  1. **Settings → Pages → Build and deployment → Source:** اختر **GitHub Actions**.
  2. **Settings → Secrets and variables → Actions:** أضف `VITE_WEB3FORMS_ACCESS_KEY` (مطلوب لنموذج التواصل).
- للنشر على *موقع مستخدم* بدلاً من ذلك (مستودع `<user>.github.io`)؟ غيّر `base` إلى `'/'`.

### التواصل

[![GitHub](https://img.shields.io/badge/GitHub-Siki--Miki-181717?style=flat-square&logo=github)](https://github.com/Siki-Miki)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/ali-abboud-228578409/)
[![X](https://img.shields.io/badge/X-black?style=flat-square&logo=x&logoColor=white)](https://x.com/alicoo_abboud)

### الترخيص

هذا المشروع مرخّص برخصة **MIT** — راجع ملف [LICENSE](LICENSE).
حقوق النشر © 2026 SikiMiki.

---

<div align="center">

**Portfolio Prime** · Built with 💙

</div>
