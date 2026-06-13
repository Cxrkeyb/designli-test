# Mobile — StockAlerts (React Native CLI)

React Native (bare CLI) app: login, real-time stock list, market heatmap, charts, price-alert
form, and FCM push notifications.

See the **full documentation** (architecture, Firebase, APK build, env vars) in the
[root README](../README.md).

## Quick setup

```bash
npm install
# Configure Firebase: copy your google-services.json to android/app/ (see root README)
npm start            # Metro
npm run android      # build + install on emulator/device
```

> The app targets `http://10.0.2.2:8000` (PC host from the Android emulator). For a physical device
> or a distributable APK, change `API_BASE_URL` in `src/config/env.ts` and rebuild.

## Structure

```
src/
├── api/          axios client + endpoints (auth, stocks, alerts, device-token)
├── components/   Button, Input, PriceChange, SymbolBadge, Sparkline,
│                 FeaturedCard, MarketHeatmap, Logo, ToastBanner
├── config/       env (backend/WS URLs)
├── hooks/        useStocks, useStockHistory, useAlerts, useProfiles, useColors
├── navigation/   RootNavigator (auth / tabs / stacks) + navigationRef (deep links)
├── screens/      Login, Stocks, StockDetail, Alerts, CreateAlert
├── services/     socket.io (JWT handshake), FCM, native module (AppInfo)
├── store/        auth, toast, market (Zustand)  — auth persisted in AsyncStorage
└── utils/        pure, testable logic (quote, symbolColor, companyName)
```

## Scripts

`start` · `android` · `tsc` (typecheck) · `test` · `build:android` (release APK)
