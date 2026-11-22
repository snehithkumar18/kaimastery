# Google Play Store Publication Guide for KAI Mastery

This guide provides the exact steps to generate your production Android App Bundle (`.aab`) and publish **KAI Mastery** to the Google Play Store.

---

## 1. Prerequisites Checklist

- [x] **Privacy Policy URL:** `https://kaimastery.vercel.app/privacy.html`
- [x] **Terms of Service URL:** `https://kaimastery.vercel.app/terms.html`
- [x] **512x512 PNG Play Store Icon:** `public/icon-512.png`
- [x] **192x192 PNG Android Icon:** `public/icon-192.png`
- [x] **In-App Account & Data Deletion:** Wired inside Settings modal (Danger Zone)
- [x] **Digital Asset Links verification:** `public/.well-known/assetlinks.json`
- [ ] **Google Play Developer Account:** One-time $25 fee at [play.google.com/console](https://play.google.com/console).

---

## 2. Generating the Android App Bundle (.aab)

We use Google's official **Bubblewrap CLI** or **PWABuilder**. Both produce an official signed `.aab` package that runs full-screen with native performance.

### Option A: Using PWABuilder (Fastest - No Android Studio Needed)

1. Open **[https://www.pwabuilder.com](https://www.pwabuilder.com)** in your browser.
2. Enter your live URL: `https://kaimastery.vercel.app` and click **Start**.
3. PWABuilder will automatically analyze the PWA manifest and service worker.
4. Click **Package for Stores** → Select **Android**.
5. Configure package settings:
   - **Package ID:** `com.kaimastery.app`
   - **App Name:** `KAI Calisthenics Mastery`
   - **Short Name:** `KAI`
   - **Version:** `1.0.0` (Version Code `1`)
   - **Display Mode:** `Standalone` (Full-screen)
   - **Signing Key:** Select *Generate a new signing key* (save this keystore file safely!).
6. Click **Generate** and download your **`kai_mastery_android.zip`**.
7. Inside the zip, you will find your **`app-release-bundle.aab`** ready for Google Play!

---

### Option B: Using Google's Bubblewrap CLI

If you have Node.js and JDK installed:

```bash
# 1. Install Google Bubblewrap globally
npm install -g @bubblewrap/cli

# 2. Initialize project from your live PWA
bubblewrap init --manifest=https://kaimastery.vercel.app/manifest.webmanifest

# 3. Build the production signed Android App Bundle (.aab)
bubblewrap build
```

This generates `app-release-signed.aab`.

---

## 3. Google Play Console Setup

1. Log into **[Google Play Console](https://play.google.com/console)**.
2. Click **Create App**:
   - **App name:** `KAI Calisthenics Mastery`
   - **Default language:** `English (United States)`
   - **App or game:** `App`
   - **Free or paid:** `Free`
3. In the Left Menu, complete **Set up your app**:
   - **Privacy Policy:** Paste `https://kaimastery.vercel.app/privacy.html`
   - **App Access:** Select *All functionality is available without special access* (or provide demo login).
   - **Ads:** Select *No, my app does not contain ads*.
   - **Content Rating:** Complete the questionnaire (Health/Fitness category, Violence: None).
   - **Target Audience:** Select *18 and over* (or 13+).
   - **Financial Features:** Select *My app doesn't provide financial features*.
   - **Data Safety Form:**
     - Data collected: Email address (optional, for account identification).
     - Camera permission: Ephemeral real-time joint tracking (NOT collected or uploaded).
     - Data shared: *No user data is shared with third parties*.
     - Data deletion: Select *Yes, users can delete their data in-app or via URL*.
4. **Store Listing Assets:**
   - **App Icon:** Upload `kai mastery app/frontend/public/icon-512.png` (512x512).
   - **Feature Graphic:** `1024 x 500 px` banner.
   - **Short Description:** *Master bodyweight skills from push-ups to planche with anime biomechanics.*
   - **Phone Screenshots:** At least 2 to 4 vertical screenshots (capture from `https://kaimastery.vercel.app`).
5. **Release Track:**
   - Go to **Testing** → **Closed Testing**.
   - Create a new release and upload your **`app-release-bundle.aab`**.
   - Add your 20 testers (friends, family, Instagram community).
   - Once the 14-day testing period passes, click **Apply for Production Release**!

---

## 4. Digital Asset Links (Eliminating the Browser Bar)

Once Google signs your app (or with your release keystore), copy the **SHA-256 fingerprint** from Google Play Console (*Release → Setup → App Integrity*):

Open `kai mastery app/frontend/public/.well-known/assetlinks.json`:
```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "com.kaimastery.app",
      "sha256_cert_fingerprints": [
        "PASTE_YOUR_GOOGLE_PLAY_SHA256_FINGERPRINT_HERE"
      ]
    }
  }
]
```
Push to GitHub to deploy to Vercel. Google Chrome on Android will immediately recognize the domain and remove any remaining browser URL bars.
