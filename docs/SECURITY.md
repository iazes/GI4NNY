# GI4NNY — Security

The app holds client names, phone numbers, addresses, prices and supplier documents of a real
business. "Protected" means: a lost phone does not expose them, other apps cannot read them, an update
never loses them, the repo never contains them, and nothing leaves the phone without a reason.

## Threats → controls

| Threat | Control | Where |
|---|---|---|
| Phone lost/stolen, unlocked or picked up | App lock on open + re-lock after N min in background (biometric, device credential fallback; app PIN only if the device has no lock) | `native/lock.ts`, `Lock` screen |
| Content visible in Recents / screenshots / screen share | `FLAG_SECURE` (default on, config can turn off) | `MainActivity.kt` |
| Data read from the file system (root, forensic, ADB backup) | Store encrypted AES-GCM 256; key in Android Keystore via secure storage; `allowBackup=false` | `persist/*`, manifest |
| Data lost (phone broken, reinstall) | Rotating local copies + **encrypted manual backup** (passphrase, PBKDF2 600k) to Drive/WhatsApp/email + monthly reminder | `persist/backup.ts` |
| Update refuses to install → uninstall → data gone | **One release keystore forever**, kept in GitHub secrets + Nicola's password manager | CI, below |
| Secrets leaked | There are no API keys. The only secret is the app PIN hash (PBKDF2), in secure storage only; never in logs, Preferences, store, backups | `native/pin.ts`, `native/secure.ts` |
| Data sent to third parties | Nothing is sent: CSP `connect-src 'self'`, native HTTP bridge off, the assistant runs on the phone, speech only on-device. No analytics, no crash reporting SDK, no fonts/CDNs. The e2e test fails on any request outside the app | `vite.config.ts`, `capacitor.config.ts`, `assistant/*`, `native/speech.ts` |
| Malicious web content in the app WebView | CSP without inline scripts, no `eval`, no remote code; external links open outside the app | `index.html`, `native/intents.ts` |
| Supplier portal session abused | Portal only in the isolated `PortalActivity` (separate WebView, no JS bridge to the main app except the download result), user logs in himself, no password stored in v1 | `PortalActivity.kt` |
| Shared files with malicious content | Accept only `application/pdf` and `image/*`; copy to cache, size limit 25 MB, never execute; PDFs are only shown by the system viewer | `ShareInPlugin.kt` |
| Repo leak | Repo private; no client data, keys, keystores, `config/local/` in git (`.gitignore`); CI secret scan | `.gitignore`, CI |
| Supply chain | Exact versions in `package-lock.json`, `npm ci` in CI, `npm audit --omit=dev --audit-level=high` fails the build; new deps need a DECISIONS entry | CI |

Blobs (photos, PDFs) are stored in the app's private directory without app-level encryption: Android
file-based encryption + sandbox protect them. Encrypting them in JS would make photo handling slow on
older phones. Revisit only if Nicola asks.

## Signing (do once, in M0)
1. `keytool -genkeypair -v -keystore gi4nny-release.jks -alias gi4nny -keyalg RSA -keysize 4096 -validity 36500` — **outside the repo**.
2. Nicola stores the `.jks` file and both passwords in his password manager (and a second offline copy).
3. With Nicola's OK: `base64 -w0 gi4nny-release.jks | gh secret set ANDROID_KEYSTORE_BASE64`, then `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
4. Delete the local copy from the build machine. Never regenerate it. If it is lost, the next install requires uninstalling (export a backup first).

## Repo
- Private repository. Collaborators: Nicola only.
- Branch protection is not assumed (may need a paid plan on private repos); CI must still be green before installing any APK.
- `config/local/` holds the real configuration of a user (company header, supplier account codes). Gitignored. Each user keeps their own.

## Portals (supplier sites)
- Never bypass login, CAPTCHA, rate limits or other protections. If the portal shows a CAPTCHA or a login, hand control to the user.
- Use the portal as the user would: one search at a time, at least 5 s apart, real clicks on the page's own controls.
- Check the portal's terms of use before automating (OPEN-QUESTIONS Q2). Without a clear OK, keep the assisted manual mode.
- HTTP-only portals: a cleartext exception for that single host, only in `PortalActivity`, and a visible note to the user. Prefer HTTPS if the host supports it.
- Every operation is logged in the certificate's `log` (when, what, result). No duplicate downloads (sha256 + document number).

## Assistant and voice
- The assistant is a rule-based parser in `src/lib/assistant/`: it reads the store in memory and never
  calls the network. Nothing to turn off, no keys to manage, no usage costs.
- Speech recognition and text to speech must run on the device. A recognizer or voice that needs a server
  is not used (the web fallback checks `processLocally` and `localService`).
- Writes happen only after Conferma on the card; calls and Maps open only on the user's tap.
