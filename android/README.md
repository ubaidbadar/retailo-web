# Retailo on Google Play

A Trusted Web Activity: an Android app that shows https://retailo.restora.live full screen. Website updates reach it
without a new release. Build again only when `twa-manifest.json` changes (name, icons, colours, shortcuts) or Google
Play asks for a newer Android version.

The package id `live.restora.retailo` cannot be changed after the first upload.

## Build

```bash
npm i -g @bubblewrap/cli
cd android
# Once only. Keep android.keystore and its password safe and backed up; never commit them.
keytool -genkeypair -v -keystore android.keystore -alias android -keyalg RSA -keysize 2048 -validity 10000
bubblewrap update --skipVersionUpgrade
bubblewrap build
```

Bubblewrap offers to download the JDK and Android SDK on its first run. Upload `app-release-bundle.aab` to Play
Console. For a later release, run `bubblewrap update` (it raises the version), then `bubblewrap build`.

## Link the website to the app (after the first upload)

In Play Console open **App integrity** and copy the SHA-256 fingerprint of the **app signing key** and of the
**upload key**. Put them in `public/.well-known/assetlinks.json` and deploy the website:

```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "live.restora.retailo",
    "sha256_cert_fingerprints": ["APP_SIGNING_SHA256", "UPLOAD_SHA256"]
  }
}]
```

Without it the app opens with a browser bar, and notifications come from Chrome.
