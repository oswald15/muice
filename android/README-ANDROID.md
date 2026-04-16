# Android build

Le dossier Android natif sera généré après installation des dépendances et synchronisation Capacitor.

```bash
npm install
npm run build
npx cap add android
npm run android:sync
npm run android:open
```

Dans Android Studio:
- attendre la synchronisation Gradle
- choisir un device ou un émulateur
- Build > Build APK(s)
