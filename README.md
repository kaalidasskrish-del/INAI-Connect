# INAI — Native App Codebase

**INAI by Krish** — a colourful Expo React Native (TypeScript) app for small businesses:
visible, trusted, connected. Owner, staff, customer, supplier and bank in one circle.

> This zip is the **source codebase**, ready to push to GitHub and build with EAS.
> It is **not** a compiled APK/IPA. Compiling and publishing needs your own
> Expo/EAS account, Google Play Developer account ($25 one-time) and
> Apple Developer account ($99/year), plus store review.

## What's inside

- Login (OTP demo) + Demo login as Krish (Authority)
- Dashboard, Voice Billing (typed parser + speech placeholder), Stock, Khata
- Network (supplier/customer/staff/bank), Business Passport
- More hub, Reports & GST, Loyalty & Delivery
- Plans: **Free ₹0 (ads) / Pro ₹149/month / Business ₹399/month** (₹1,499 / ₹3,999 yearly)
- Ads: Free-tier banner + sponsored slots; Pro/Business ad-free
- Authority Panel: ad create/pause state, impressions/clicks/CTR, earnings view
- Settings: Language **Tanglish / English / தமிழ் / हिन्दी**, themes, fonts, business types
- Terms & Privacy screens, sample data, colourful UI, "by Krish"

## Tech stack

Expo SDK 52 • React Native 0.76 • React 18 • TypeScript • React Navigation
(bottom tabs + native stack) • AsyncStorage • expo-speech / expo-av placeholders

## Setup

```bash
npm install
cp .env.example .env   # placeholders only — never commit real keys
npx expo start
# scan QR with Expo Go, or press a (Android) / i (iOS simulator)
npm run typecheck
```

## Push to GitHub

```bash
git init
git add .
git commit -m "INAI native app codebase by Krish"
git branch -M main
git remote add origin https://github.com/<your-username>/inai.git
git push -u origin main
```

## Build with EAS (APK / AAB / IPA)

```bash
npm install -g eas-cli
eas login
eas init            # creates your EAS projectId — paste it into app.json
eas build --platform android --profile preview     # APK for testing
eas build --platform android --profile production  # AAB for Play Store
eas build --platform ios --profile production      # IPA for App Store (needs Apple Developer)
eas submit --platform android
eas submit --platform ios
```

App identity: name **INAI**, Android package / iOS bundle id **com.krish.inai**.
Add real `assets/icon.png`, `splash.png`, `adaptive-icon.png`, `favicon.png`
(1024×1024 icon recommended) before a production build.

## Cautious / production checklist

- **No real payment or ads keys are included.** `.env.example` has placeholders only.
  Connect Razorpay (subscriptions) and Google AdMob (Free-tier ads) with your own
  KYC-verified accounts; keep secret keys on a backend, never in the app.
- Voice billing mic is a **placeholder**: add a speech-recognition native module
  and use an EAS development build (Expo Go cannot run custom native modules).
- Replace sample data (`src/data/sample.ts`) with your API/backend + auth + database.
- Publish a real Privacy Policy URL and complete Play Data Safety / App Privacy forms.
- Test on real Android + iPhone devices before store submission.

## Project structure

```
App.tsx                  navigation (tabs + stack)
app.json / eas.json      Expo + EAS build config
src/screens/             Login, Dashboard, Billing, Stock, Khata, Network,
                         Passport, More, Plans, Admin, Settings, Legal, Reports, Loyalty
src/components/UI.tsx    shared colourful UI + AdBanner + LanguageSwitcher
src/context/             app state (language, theme, plan, user, ads)
src/i18n/                Tanglish / English / Tamil / Hindi strings
src/theme/               themes + fonts
src/data/sample.ts       plans, products, khata, network, ads (sample)
```

— by Krish
