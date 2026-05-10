# Play Store Release

## Ready in code

- Release build is configured to use a real upload keystore instead of the debug keystore.
- Production EAS profile builds an Android App Bundle (`.aab`).
- Release minification and resource shrinking are enabled.
- Unnecessary Android permissions are blocked for Play Store review safety.
- App version check / force update flow is already integrated in the app.

## Before first upload

1. Create or provide your Android upload keystore.
2. Set these Gradle properties in `android/gradle.properties` or your CI secret store:

```properties
MYAPP_UPLOAD_STORE_FILE=sereniomind-upload-key.keystore
MYAPP_UPLOAD_STORE_PASSWORD=replace-with-your-store-password
MYAPP_UPLOAD_KEY_ALIAS=sereniomind-key-alias
MYAPP_UPLOAD_KEY_PASSWORD=replace-with-your-key-password
```

3. Put the keystore file here:

```text
android/app/sereniomind-upload-key.keystore
```

4. If you do not have a keystore yet, generate one with this command:

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore sereniomind-upload-key.keystore -alias sereniomind-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

If your terminal has trouble with the filename, use this exact safer command instead:

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore sereniomind-upload-key.keystore -alias sereniomind-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

5. Make sure `android.package` in `app.json` matches the Play Console app package:

```json
com.sabbir321.sereniomindmobile
```

6. Update the version before every store release:

- `expo.version` in `app.json`
- `android.versionCode` in `app.json`

## Exact `gradle.properties` format

Add these lines at the bottom of `[android/gradle.properties](d:/allproject/Doctor/App/android/gradle.properties)`:

```properties
MYAPP_UPLOAD_STORE_FILE=sereniomind-upload-key.keystore
MYAPP_UPLOAD_STORE_PASSWORD=your_real_store_password
MYAPP_UPLOAD_KEY_ALIAS=sereniomind-key-alias
MYAPP_UPLOAD_KEY_PASSWORD=your_real_key_password
```

Notes:

- `MYAPP_UPLOAD_STORE_FILE` is just the keystore filename because the app is configured to read it from `android/app/`
- Do not commit the real passwords to Git
- Keep a secure backup of the keystore and passwords, otherwise future Play Store updates will break

## Build commands

### EAS production build

```bash
npx eas build --platform android --profile production
```

### Local Gradle bundle build

```bash
cd android
./gradlew bundleRelease
```

Output:

- `android/app/build/outputs/bundle/release/app-release.aab`

## Recommended release sequence

1. Increase app version in `[app.json](d:/allproject/Doctor/App/app.json)`.

Example:

```json
"version": "1.0.1"
```

2. Increase Android build number in the same file.

Example:

```json
"versionCode": 2
```

3. Confirm keystore lines exist in `android/gradle.properties`.
4. Confirm keystore file exists in `android/app/`.
5. Run typecheck:

```bash
npx tsc --noEmit
```

6. Build production AAB with EAS:

```bash
npx eas build --platform android --profile production
```

7. Download the generated `.aab`.
8. Go to Play Console:

- `Production` or `Internal testing`
- `Create new release`
- upload the `.aab`
- add release notes
- review and roll out

## Local release build sequence

If you want to build locally instead of EAS:

```bash
cd android
./gradlew clean
./gradlew bundleRelease
```

Final output:

```text
android/app/build/outputs/bundle/release/app-release.aab
```

## Play Console checklist

- App name, short description, full description
- App icon and feature graphic
- Screenshots
- Privacy Policy URL
- Data safety form
- Test login if Google sign-in is required for review
- Content rating
- Target audience
- Production release notes
