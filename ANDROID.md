# Building Petal Parlor for Google Play

The game is one web page (`index.html`). GitHub Pages shows it on the web.
For Android, a free tool called **Capacitor** wraps that same page in a real
Android app. The `android/` folder in this repo is that wrapper project.

## What each file does

| File / folder | What it is |
|---|---|
| `index.html` | The whole game. Edit the game here, never inside `android/`. |
| `fonts/` | The two game fonts, bundled so the app works offline. |
| `privacy.html` | Privacy policy. Live at https://chopsfalife.github.io/petal-parlor-play/privacy.html (Play asks for this link). |
| `package.json` | Lists the tools (Capacitor 8) and three shortcut commands. |
| `capacitor.config.json` | App ID, app name, and where the web files are (`www`). |
| `scripts/copy-web.js` | Copies the game files into `www/` before a build. |
| `android/` | The Android Studio project Capacitor made. Icons and splash are already set. |
| `store/` | Play listing text, feature graphic and phone screenshots. |

**App ID: `com.chopzterlabs.petalparlor`.** Play never lets you change it after the
first upload. To pick another, change it in `capacitor.config.json`,
`android/app/build.gradle` (`namespace` and `applicationId`) and
`android/app/src/main/res/values/strings.xml`, before uploading.

## One-time setup on your PC

1. Install **Node.js 22 LTS or newer** (nodejs.org).
2. Install **Android Studio** (developer.android.com/studio). First launch: accept the
   default setup so it downloads the Android SDK.
3. In GitHub Desktop, pull `main` of petal-parlor-play, then open a terminal in
   `C:\Projects\petal-parlor-play` and run:

```
npm install
```

## Every build (after changing the game)

```
npm run sync
npm run open
```

`sync` copies the game into the app; `open` opens the project in Android Studio.

In Android Studio:

1. Wait for "Gradle sync" to finish (bottom bar; first time takes a while).
2. Optional test: plug in your phone with USB debugging on and press the green ▶ Run.
3. **Build > Generate Signed App Bundle or APK... > Android App Bundle > Next.**
4. First time only: **Create new...** key store.
   - Save it OUTSIDE the repo, e.g. `C:\Users\<you>\Documents\keys\petal-parlor-upload.jks`.
   - Make a strong password and store it in your password manager.
   - Key alias: `upload`. Validity: 25+ years. Fill in your name.
5. Choose **release**, press **Create**. The file appears at
   `android\app\release\app-release.aab`. That's what you upload to Play.

### The key matters

The `.jks` file is your **upload key**. Google re-signs the app with its own key
(Play App Signing), so if you lose the upload key Google can reset it, but that
takes a support request and days. Back it up (e.g. a USB stick + cloud drive).
Never put it in this repo: the repo is public. `.gitignore` already blocks
`*.jks` and `*.keystore`.

### Next versions

Before each new upload, raise `versionCode` by 1 (and `versionName` if you like)
in `android/app/build.gradle`. Play refuses a bundle whose versionCode it has seen.
