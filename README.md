# The Cloud Kitchen (`thecloudkitchen.online`) & Rasoi.online (`rasoi.online`)

Independent informational websites featuring free kitchen/tiffin utilities, hourly Indian food & industry updates, SEO buying guides, Amazon.in Associates links, and Google AdSense support. No commercial services or food orders are offered.

## Architecture
- **Customer Content Hub (`thecloudkitchen.online`):** Weekly Tiffin Planner, Home vs. Delivery Savings Widget, regional dish guides (`/guides`), 4★+ home buyer guides (`/picks`), and hourly consumer food news (`revalidate = 3600`).
- **Business Content Hub (`rasoi.online`):** Profit & Commission Calculator, 14-digit FSSAI Format Checker, Printable QR Menu Maker, 12-item kitchen/packaging catalog (`/gear`), and hourly FSSAI/food-tech updates.
- **Email + Telegram Support:** Public email contact & `/contact` form (`POST /api/contact`) dispatches instant Telegram alerts with a signed 1-tap quick-reply link (`/support/reply`) backed by Brevo transactional email.

## Local Development
```bash
npm install
npm run dev
```
See `.env.example` for optional environment variables (`NEXT_PUBLIC_AMAZON_TAG`, `NEXT_PUBLIC_ADSENSE_CLIENT`, `NEXT_PUBLIC_CONTACT_EMAIL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`).
