# World Tycoon - native Kotlin Android app

Kotlin host app (no Capacitor / Cordova). The game ships inside the app (`app/src/main/assets/game`) and is
shown in a WebView through `WebViewAssetLoader`, so it opens fast, is a secure context (voice chat works)
and needs no extra bridge. Multiplayer uses the relay set in `assets/game/net-config.js`
(`https://tycoongame.website`) - the same server and rooms as the website.

* `MainActivity.kt` - everything native: edge-to-edge, splash, back button, microphone permission, invite links.
* Invite links `https://tycoongame.website/?join=CODE` open the app (add `/.well-known/assetlinks.json` on the
  site so Android opens them without asking; the file needs the SHA-256 of the Play app-signing key).
* The page is served from `https://localhost/...` inside the app because the relay only accepts known origins and
  `https://localhost` is already on its list. Nothing is ever requested from a real localhost server.

## Build
1. `python make-assets.py <path to the web game's www folder>` (copies the game, swaps in the Kotlin back-button glue)
2. Copy `keystore.properties.example` to `keystore.properties` and fill it in (leave it out for an unsigned build)
3. `gradlew bundleRelease assembleRelease` (JDK 17+, Android SDK 37)
   * AAB for Play: `app/build/outputs/bundle/release/app-release.aab`
   * APK for a phone: `app/build/outputs/apk/release/app-release.apk`
