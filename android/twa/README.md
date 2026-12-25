# NOVIQ Android release (Trusted Web Activity)

NOVIQ's Next.js frontend is now an installable Progressive Web App. The recommended lightweight Play Store route is a **Trusted Web Activity (TWA)**, which packages the deployed HTTPS PWA in an Android application while keeping the web app as the source of truth.

A TWA is not a substitute for backend security. Do not submit NOVIQ for public distribution until the multi-user isolation blocker in [`../../docs/RELEASE_READINESS.md`](../../docs/RELEASE_READINESS.md) is resolved.

## Required before packaging

- A stable production HTTPS domain (not localhost or a preview deployment).
- A valid PWA manifest and 192px / 512px icons (already included in `frontend/public/icons`).
- A Google Play Developer account and a unique application ID. Suggested ID: `com.yuvraj.noviq` (confirm availability before use).
- Android SDK / Java toolchain and a protected upload/signing key.
- The SHA-256 fingerprint of the signing certificate.
- A Digital Asset Links file at `https://YOUR_DOMAIN/.well-known/assetlinks.json`.
- Privacy policy, Data safety declarations, store screenshots, feature graphic, support contact, and content rating.

## Build outline

1. Deploy the PWA to its final HTTPS domain and verify `/manifest.webmanifest` and `/sw.js`.
2. Install Bubblewrap on a trusted development machine: `npm install -g @bubblewrap/cli`.
3. Initialize from the live manifest: `bubblewrap init --manifest=https://YOUR_DOMAIN/manifest.webmanifest`.
4. Confirm the package ID, start URL, app name, icons, display mode, and signing configuration.
5. Generate the Android project and build the signed Android App Bundle (`.aab`) using Bubblewrap's documented build flow.
6. Obtain the signing certificate SHA-256 fingerprint and publish the matching `assetlinks.json` at the domain's `/.well-known/` path with `Content-Type: application/json`.
7. Verify the TWA opens without browser chrome on a physical Android device. Verify sign-in, file upload, chat streaming, back navigation, external links, and offline fallback.
8. Upload the `.aab` to a Play Console internal testing track first. Complete policy forms and address review feedback before production rollout.

## Digital Asset Links template

Replace every placeholder with the final production domain, package ID, and SHA-256 fingerprint. Do not publish this template unchanged.

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "com.yuvraj.noviq",
      "sha256_cert_fingerprints": ["REPLACE_WITH_SIGNING_CERTIFICATE_SHA256"]
    }
  }
]
```

Official guides:
- Bubblewrap: https://github.com/GoogleChromeLabs/bubblewrap
- Trusted Web Activity: https://developer.chrome.com/docs/android/trusted-web-activity/
- Digital Asset Links: https://developers.google.com/digital-asset-links/v1/getting-started
- Play Console: https://play.google.com/console/about/
