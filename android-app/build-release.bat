@echo off
REM Rebuilds the Play Store bundle. Needs: Node 18+, JDK 17+ (Android Studio's JBR is fine), Android SDK 37.
REM 1) put your server address in www\net-config.js  2) run this file.
setlocal
if "%JAVA_HOME%"=="" set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
call npm install || exit /b 1
call npx cap sync android || exit /b 1
cd android
call gradlew.bat bundleRelease assembleRelease || exit /b 1
echo.
echo AAB (upload to Play): android\app\build\outputs\bundle\release\app-release.aab
echo APK (install on phone): android\app\build\outputs\apk\release\app-release.apk
