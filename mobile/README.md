# Life Lesson Zero for Android and iOS

The Capacitor 8 apps run the shared React reader from bundled files. The five-tab navigation, Android back behavior, native text and image sharing, and device library are implemented in mobile. The existing Express website continues to use its own server and SQLite database.

## Build

Install Node.js 24 and run these commands from the repository root.

    npm ci
    npm run mobile:sync

This creates a public catalog from a new in-memory seed database, builds mobile-dist and copies the assets and plugin registrations to both native projects. Run sync after changes. Never copy a production database into the apps.

### Android

Use Android Studio with Android SDK 36, Build Tools 35.0.0 and JDK 21. Run `npm run android` to sync and open Android Studio. Select a device or emulator and press Run. To assemble a development APK from the repository root after syncing, run

    cd android
    ./gradlew assembleDebug

On Windows use gradlew.bat. The output is app/build/outputs/apk/debug/app-debug.apk under android. Use a current Android System WebView. The minimum Android API is 24. Development builds are for testing only.

### iOS

On macOS with Xcode 26 or later, run `npm run ios`. Let Swift Package Manager resolve the dependencies, choose the App scheme and an iPhone simulator, then press Run. For a physical device, set a development team and a unique bundle identifier in Signing & Capabilities. Check the privacy manifest and version before archiving. The project targets iOS 15 and later. Use a current iOS release for the best WebKit support.

Both projects use com.lifelessonzero.app as a provisional identifier. Verify ownership before distribution and update the Capacitor config and native targets together if needed. Store accounts, provisioning profiles and production signing keys are separate from the source.

## Data and testing

- Reading, search, categories, biographies and lessons work offline. External references require an internet connection. Editorial changes to the server require a new content export and app build to reach mobile readers. The mobile catalog starts with the 20 seeded quotations. The admin dashboard remains on the website.
- Daily content uses UTC. Favorites, collections, journal entries and history use Capacitor Preferences on each device. These are small local records without application-level encryption or account sync. Clearing storage or uninstalling can erase them. The OS may include preferences in its own backups. PNG sharing writes a temporary file to the app cache.
- Run `npm run test:mobile` after sync with Chromium at /usr/bin/chromium or set CHROME to its path. The test uses a touch viewport, the browser fallback for Preferences, and a local static server. It verifies that the reader makes no server API or external requests. For native testing, additionally check airplane mode, relaunch persistence, the system share sheets, Android back, display cutouts, device text scaling and the software keyboard on physical devices.
