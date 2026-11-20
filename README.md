# 🍳 The Cloud Kitchen - 100% Online, 1-Man Cloud Kitchen & Food Ordering Platform

> An autonomous, zero-marginal-cost food delivery and cloud kitchen management platform built for indie founders. Inspired by Swiggy/Zomato, but designed with **0% commission**, direct UPI payouts, automated **14-digit FSSAI food license verification**, and **Autonomous AI Agents** with **Telegram notifications**.

---

## 🌟 Vision & Key Highlights

* **1-Man Company Ready**: Operates 24/7 without human employees using autonomous background AI sentinel agents.
* **100% Free Infrastructure**: Runs completely on free-tier architecture (Next.js on Vercel, Telegram Bot API, Direct UPI).
* **Flat ₹599/Month Subscription Model**: Simple predictable SaaS pricing for cloud kitchen partners with a 14-day free trial.
* **Direct 0% Commission Payouts**: Customer payments route directly to the kitchen chef's UPI ID.
* **Automated FSSAI Compliance Audit**: Validates 14-digit food licenses, state codes, registration year, and hygiene declarations.
* **Live Telegram Alert Engine**: Instant real-time alerts to the founder's phone for new kitchen registrations, orders, and ₹599 subscription payments.
* **Kitchen Display System (KDS)**: Web-based real-time order terminal for kitchen partners to manage live orders and instant out-of-stock toggles.

---

## 🚀 Live Demo & Navigation Structure

| Page | URL Path | Purpose |
|---|---|---|
| **Customer Storefront** | `/` | Swiggy/Zomato style food discovery, filters (Thalis, Biryani, Pure Veg), search, ratings. |
| **Kitchen Storefront** | `/kitchen/[id]` | Menu categories, dish cards with veg/non-veg dots, FSSAI verification modal, add-to-cart stepper. |
| **Cart & Checkout** | `/cart` | Bill breakdown (₹0 delivery & platform fees), customer address, direct UPI / COD selection. |
| **Live Order Tracking** | `/orders/[id]` | 5-stage progress timeline (Placed ➔ Kitchen Cooking ➔ Packed ➔ Out for Delivery ➔ Delivered). |
| **Kitchen Onboarding** | `/partner/onboard` | 4-step wizard: Kitchen identity, Owner UPI, 14-digit FSSAI validator, ₹599 plan activation. |
| **Kitchen Portal (KDS)** | `/partner/dashboard` | Live order stream, Accept/Prepare triggers, Add dish modal, stock toggle, ₹599 pass renewal. |
| **Super Admin Console** | `/admin` | 1-Click FSSAI approvals, MRR & GMV tracking, Telegram configuration, AI agent audit logs. |

---

## 🛡️ FSSAI Verification Engine

Every food business in India requires a 14-digit FSSAI license under the Food Safety and Standards Act. The Cloud Kitchen includes a built-in AI parser:
1. **Digit 1**: Classification (1 = Small Food Business / State Registration, 2 = Central License).
2. **Digits 2–3**: State Code mapping across all Indian States & Union Territories (e.g. `07` for Delhi, `27` for Maharashtra, `29` for Karnataka, `33` for Tamil Nadu).
3. **Digits 4–5**: Issuance / Enrollment Year.
4. **Digits 6–14**: Unique 9-digit registration serial.
5. **AI Inspection**: Computes confidence score (0–100%) and generates audit notes for the founder to approve with one click.

---

## 📱 Telegram Bot Setup (100% Free, 2 Minutes)

1. Open Telegram on your phone or desktop.
2. Search for `@BotFather` and click **Start**.
3. Type `/newbot` and follow instructions to name your bot (e.g., `TheCloudKitchenAlertsBot`).
4. Copy the HTTP API **Bot Token** (e.g., `7182948291:AAHkd9283749283...`).
5. To get your **Chat ID**, search for `@userinfobot` or `@raw_data_bot` and click **Start** to copy your numerical ID (e.g., `1029384756`).
6. Navigate to `/admin` ➔ **Telegram Alerts** tab in The Cloud Kitchen, paste the credentials, toggle **Enable**, and click **Save & Send Test Alert**.

---

## 🤖 Virtual AI Agents (Employee-Less Operations)

| Agent Name | Core Responsibility |
|---|---|
| **FSSAI Sentinel Agent** | Scans newly onboarded kitchens, parses license formats, checks state coherence, and flags issues. |
| **Subscription Guardian Agent** | Monitors ₹599 pass expiry dates, alerts kitchens 3 days prior, and auto-deactivates expired stores. |
| **Order Dispatcher Agent** | Tracks incoming orders, estimates preparation buffers, and dispatches Telegram notifications. |
| **Platform Orchestrator** | Executes routine system health sweeps and maintains audit logs for the solo founder. |

---

## 💻 Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open your browser
http://localhost:3000
```
