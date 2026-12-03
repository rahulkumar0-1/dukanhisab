# Munim: a digital business assistant for Indian shops

A React Native (Expo + TypeScript) app for a kirana owner. It covers billing, stock, the udhar khata, suppliers and profit in one place. Everything is stored on the phone, so it works without internet.

## Run it

You need Node.js 20 or newer (`brew install node`) and the **Expo Go** app on an Android or iOS phone.

```bash
cd munim
npm install
npx expo install --fix   # aligns native package versions with your Expo SDK
npx expo start           # scan the QR code with Expo Go
npm run typecheck
```

On first launch the app loads a sample shop (Sharma General Store) with two weeks of bills, so every screen has data. **Settings → Start fresh** keeps the item list and clears the rest.

Sign in with the local demo account `demo@munim.app` and password `munim123`.
The session survives an app restart. **Settings → Account → Sign out** ends the
session and keeps the shop data on the device. This is mock authentication for
the demo.

Open **Settings → Manage shops** to add or switch shops. New shops start with
empty records and their own bill numbering. Munim remembers the active shop
across restarts and imports an existing single-shop installation as the first shop.

## What's in it (mapped to the pitch)

| Pitch area | In the app |
|---|---|
| Daily briefing ("it tells, not just records") | **Home**: today's sales, est. profit, udhar due, UPI; alerts for low stock, expiry, supplier dues, old udhar, cheaper supplier; one tap sends the briefing to the owner's WhatsApp |
| A. Inventory | **Stock**: stock drops automatically with each sale; low/expiring filters; days of cover from the last 14 days of sales; reorder suggestions (lead time + 1 week); expiry dates; write-off of expired/damaged goods as a stock-loss expense |
| B. Billing | **Bill**: search, frequent items, camera barcode scan; qty ±, discount, GST-inclusive total with GST shown; cash / UPI / card / udhar; bill sent on WhatsApp |
| C. Udhar | **Khata**: balance per customer, days pending (oldest unpaid first), ledger, payments, purchase history, WhatsApp reminders one after another, opening balance from the paper khata |
| D. Suppliers | **Stock → Suppliers**: directory, purchase invoices (stock up, cost price updated), due dates, oldest-first payments, last-price comparison across suppliers, order list sent to each supplier on WhatsApp |
| E. Money and profit | **Profit**: today / week / month; sales vs previous period; gross margin; expenses; estimated profit; best and worst margin items; cash flow; receivable and payable; payment split |
| Vernacular | English / हिन्दी toggle in Settings |
| Offline first, owner owns data | AsyncStorage on the device; Settings → Export all data |

## Project structure

```text
index.ts                     Expo entry point
app.json                     Expo configuration
src/
  application/
    App.tsx                  App providers and startup
    navigation/
      RootNavigator.tsx      Tab and stack registration
      routes.ts              Route parameters and typed navigation
      linking.ts             Browser URLs and native deep-link configuration
  features/
    auth/                    Sign-in screen and session provider
    billing/                 Sales and checkout
    home/                    Daily briefing
    inventory/               Stock and product editing
    khata/                   Customer ledgers and payments
    reports/                 Profit and cash flow
    scanning/                Barcode scanner and scan results
    settings/                Shop preferences and data export
    shops/                   Shop creation, switching, and active shop
    suppliers/               Suppliers, purchase invoices, and orders
  data/
    store.tsx                React provider and store hooks
    reducer.ts               Dispatches actions to business-area slices
    slices/                  Billing, inventory, khata, suppliers, expenses, settings
    api/mockShopApi.ts        Shop directory, selection, and snapshot operations
    api/mockAuthApi.ts        Demo credentials and local session operations
    database/localDatabase.ts AsyncStorage-backed mock local database
    database/shopDirectory.ts Account-scoped shop IDs and active shop
    seed.ts                  Sample shop and reset data
  domain/                    Business types and calculations
  integrations/              WhatsApp messages and app handoff
  shared/
    format.ts                Date, currency, and input helpers
    i18n.ts                  English and Hindi translations
    ui/                      Shared React Native components and styles
```

Put screens and feature-specific logic in the folder that owns the workflow. Register
routes in `src/application/navigation` and keep screens' navigation imports pointed at
`routes.ts` so route definitions can be used independently of screen registration.
Keep business calculations in `src/domain` independent of React and persistence.

The web app supports direct routes such as `/billing`, `/stock?filter=low`,
and `/settings`. Configure static web hosts to serve `index.html` for app routes
so direct visits and refreshes work. Native builds register the `munim://` scheme.

The store applies each action through one slice. Operations such as an udhar
sale update the bill, stock, and ledger in a single state transition. The store
loads and saves shop snapshots through the mock shop API. The local database
uses one AsyncStorage key per account and shop and serializes writes. The
account directory records the active shop. The first sign-in copies legacy
`munim.state.v1` data into the first shop if present, otherwise it creates the
sample shop. Failed reads preserve the stored data, and failed writes can be
retried from the in-app message.

## Not built yet (later roadmap phases)

- Sending reminders or briefings automatically: this needs the WhatsApp Business API and a server. For now the app opens WhatsApp with the message ready and the owner presses send.
- Cloud backup and sync, multi-counter and staff logins, CA console, GST return export
- Voice entry, more regional languages, photo-to-khata import
- Distributor ordering, lending, ONDC, and gating features by paid plan
- Bluetooth thermal printing
- Sample barcodes are placeholders: scan a real pack in the item form to set its barcode.
