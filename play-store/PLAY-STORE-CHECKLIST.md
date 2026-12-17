# World Tycoon — Google Play checklist

## Files in this package
- `app-release.aab`  <- upload THIS to Play Console (Production / Internal testing)
- `app-release.apk`  <- signed APK, for installing on your own phone to try it
- `app-debug.apk`    <- debug build, same purpose
- `store/play-icon-512.png`, `store/play-feature-1024x500.png`, `store/screenshot-*.jpg` <- store listing graphics
- `store/privacy-policy.html` <- host this on a public URL (GitHub Pages works) and paste the URL in Play Console
- `release/tycoon-upload.jks` + `android/keystore.properties` <- YOUR SIGNING KEY. Back both up somewhere safe
  and NEVER commit them. If you lose the key you cannot update the app (unless you enrol in Play App Signing, recommended).

## Before you upload — decisions only you can make
1. **Package name** is `com.worldtycoon.game` (placeholder). It can never change after the first upload.
   To change it: edit `appId` in capacitor.config.json, `namespace`/`applicationId` in android/app/build.gradle,
   and move the Java folder, then rebuild.
2. **App name** "World Tycoon" (edit in capacitor.config.json). Check Play doesn't already have a clash.
3. **Developer account**: a Google Play developer account (one-time US$25). New personal accounts must run a
   closed test with 12+ testers for 14 days before Production access.
4. **Privacy policy URL**: required (the app uses the internet and the microphone). Put your contact email into
   `privacy-policy.html` first.

## Play Console answers (suggested)
- Category: Games > Board.   Contains ads: No.   In-app purchases: No.
- Target audience: 13+ is the safe choice (chat between players). Younger audiences trigger the Families policy.
- Data safety: collects no data for the developer. Voice (optional mic) and chat are peer-to-peer between players;
  say "audio is processed but not collected/stored". Data is encrypted in transit (WebRTC/WSS).
- Permissions: INTERNET, ACCESS_NETWORK_STATE, RECORD_AUDIO (optional voice chat), MODIFY_AUDIO_SETTINGS.
- Content rating questionnaire: simulated gambling = No (no real money), user-generated content = Yes (chat),
  violence = None.

## Short description (80 chars)
Buy the world, one country at a time. Play with friends or bots!

## Full description
World Tycoon is a fast, colourful property-trading board game for 2–6 players.
Roll the dice, buy countries, airports and canals, collect rent and bankrupt your rivals.

* 5 worlds: World Tour, Seven Kingdoms, Petrol Empire, Farm and Space Frontier
* Play Online: jump into a quick match, or open a Private Room and invite friends with a code or link
* Smart bots fill empty seats
* Live auctions with quick-bid buttons
* Trades, mortgages, houses and hotels, rematch in the same room
* Voice chat and emoji stickers
* 7 looks: Velvet, Classic, Neon Nights, Pixel Arcade, Noir & Gold, Candy Pop, Blueprint
* No ads, no accounts, no purchases

## Multiplayer in the app (IMPORTANT)
The app contains the whole game; only networking talks to a server.
- Put your server's HTTPS address in `www/net-config.js` (`relay: 'https://your-server'`), run `build-release.bat`,
  and upload the new AAB. Then the app and your website share the same rooms, quick-match and bots:
  an app player can join a website player's room and the other way round (tested: Android app hosted a
  room, a browser player joined it through the relay, and the match started).
- The server is `server/lan-server.js` (Node, no packages) and must be reachable over **HTTPS** (a reverse proxy
  such as Caddy/nginx, or a host like Render/Fly). It already sends CORS headers so the app may call it.
  Make sure the proxy does not buffer `/r/sse` (Server-Sent Events).
- Without a relay address the app falls back to the free public PeerJS broker: private rooms with friends work,
  but Play Online quick-match becomes you + computer players, and app rooms are NOT visible to website players.
- Some country flags are fetched from flagcdn.com and need internet.

## Rebuilding
```
npm install
npx cap sync android
cd android
gradlew bundleRelease      (needs JDK 17+ and Android SDK 37)
```
Output: android/app/build/outputs/bundle/release/app-release.aab
Bump `versionCode` in android/app/build.gradle for every Play upload.
