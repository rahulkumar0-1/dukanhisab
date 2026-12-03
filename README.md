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
    billing/                 Sales and checkout
    home/                    Daily briefing
    inventory/               Stock and product editing
    khata/                   Customer ledgers and payments
    reports/                 Profit and cash flow
    scanning/                Barcode scanner and scan results
    settings/                Shop preferences and data export
    suppliers/               Suppliers, purchase invoices, and orders
  data/                      App state, persistence, and sample data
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

The store applies business updates through the reducer and serializes saves
through AsyncStorage. The app loads the saved shop before showing screens.
Failed reads preserve the stored data, and failed writes can be retried from
the in-app message.

## Not built yet (later roadmap phases)

- Sending reminders or briefings automatically: this needs the WhatsApp Business API and a server. For now the app opens WhatsApp with the message ready and the owner presses send.
- Cloud backup and sync, multi-counter and staff logins, CA console, GST return export
- Voice entry, more regional languages, photo-to-khata import
- Distributor ordering, lending, ONDC, and gating features by paid plan
- Bluetooth thermal printing
- Sample barcodes are placeholders: scan a real pack in the item form to set its barcode.
