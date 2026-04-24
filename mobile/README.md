# BeSupply mobile app

Cross-platform (iOS + Android) customer app for
[www.besupply.be](https://www.besupply.be), built with
[Expo](https://expo.dev) + React Native + TypeScript, talking directly to the
Odoo eCommerce backend at `brusselsgifts.odoo.com` over JSON-RPC.

## Features

- Email/password sign in against Odoo (`/web/session/authenticate`)
- Product catalog with search, pulled from `product.template`
- Product detail screen with quantity selector
- Cart with per-item quantity, stored locally (survives app restarts)
- Checkout that creates a draft `sale.order` for the signed-in partner — or
  hands off to the existing web checkout if you prefer to keep payment on the
  website
- Order history pulled from `sale.order`
- Session cookie persisted securely via `expo-secure-store`

## Project layout

```
mobile/
├─ App.tsx                 # Root providers + navigation
├─ app.json                # Expo config (name, bundle IDs, Odoo URL)
├─ eas.json                # EAS build/submit profiles
├─ src/
│  ├─ api/
│  │  ├─ client.ts         # Odoo JSON-RPC client + session handling
│  │  ├─ products.ts       # product.template / product.public.category
│  │  ├─ orders.ts         # sale.order create / read / confirm
│  │  └─ types.ts
│  ├─ context/
│  │  ├─ AuthContext.tsx   # Sign in, sign out, persisted session
│  │  └─ CartContext.tsx   # Cart state, persisted in AsyncStorage
│  ├─ navigation/
│  │  ├─ RootNavigator.tsx # Auth gate + tabs + stack
│  │  └─ types.ts
│  ├─ screens/             # Login, Products, ProductDetail, Cart,
│  │                       # Checkout, Orders, Account
│  ├─ components/          # ProductCard, QuantityStepper
│  └─ theme/theme.ts
└─ assets/
```

## Prerequisites

- Node.js 18+
- `npm i -g expo-cli eas-cli` (or use `npx`)
- Xcode (for iOS simulator) and Android Studio (for Android emulator)
- An Expo account if you want to build with EAS

## Setup

```bash
cd mobile
npm install
```

### Configure the Odoo endpoint

`app.json` has two knobs under `expo.extra`:

```json
"extra": {
  "odooUrl": "https://brusselsgifts.odoo.com",
  "odooDb": "brusselsgifts"
}
```

- `odooUrl` — the public URL of the Odoo instance. The app hits this
  directly for JSON-RPC, so it must be the `*.odoo.com` host (not the
  customer-facing `besupply.be` vanity domain, which doesn't necessarily
  expose `/web/session/authenticate`).
- `odooDb` — the database name. On Odoo SaaS (`*.odoo.com`) this is always
  the subdomain, i.e. `brusselsgifts`.

If you later map `brusselsgifts.odoo.com` onto `www.besupply.be` with full
pass-through of `/web/*` routes, you can switch `odooUrl` back to
`https://www.besupply.be`.

## Run locally

```bash
npm start          # Expo dev server, scan QR with Expo Go on phone
npm run ios        # iOS simulator
npm run android    # Android emulator
```

On first run Expo will install the iOS/Android dev client. You can also use
Expo Go for quick iteration (no native code is required in this scaffold).

## Build for the stores

This uses [EAS Build](https://docs.expo.dev/build/introduction/):

```bash
eas login
eas build:configure    # first time only
eas build --platform android     # produces an AAB for Play Store
eas build --platform ios         # produces an IPA for TestFlight/App Store
```

Submit with:

```bash
eas submit --platform android
eas submit --platform ios
```

## Odoo backend requirements

The app authenticates users as real Odoo portal/internal users, not as the
public website user. For this to work end-to-end you need:

1. **Portal users** for your customers. Easiest path: enable
   *Website → Configuration → Settings → Customer Account → On invitation*
   or *Free sign up*, and create a portal user per customer.
2. **Access rights for `sale.order`.** Portal users by default can read their
   own orders but cannot `create` them directly. Either:
   - Give the user a dedicated salesperson-lite group with `create` on
     `sale.order` scoped to their own `partner_id`, or
   - Skip `createDraftOrder` and use the **"Pay on besupply.be"** button on
     the checkout screen, which opens
     `https://www.besupply.be/shop/checkout` in the system browser and lets
     Odoo's existing website flow handle it. The cart items themselves live in
     the app; the user re-adds them or you extend the backend with a custom
     `/shop/cart/app_sync` controller.
3. **CORS** — if your Odoo frontend serves on a different origin from the
   one the app calls, allow requests from the app. Most Odoo setups don't
   need this because mobile clients don't send a browser `Origin`. If you
   put a proxy/CDN in front, make sure it forwards `Cookie` and `Set-Cookie`
   so the session survives.

## Known limitations / next steps

- No product variants yet — the app treats each `product.template` as a
  single purchasable item. Variant selection can be added by reading
  `attribute_line_ids` and presenting a picker before add-to-cart.
- No in-app payment — see the Odoo backend note above.
- No push notifications — wire up `expo-notifications` and an Odoo webhook on
  `sale.order.state` if you want order-status pushes.
- Images come from `/web/image/product.template/<id>/image_512`. If that route
  returns 403 for public users you need to publish the products (
  *Website → eCommerce → Products → Publish*).
