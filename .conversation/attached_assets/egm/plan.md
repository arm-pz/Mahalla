# Product & Architecture Plan — Mahalla v2 (Sole-Breadwinner Safety Net)

> **Compiled Truth** *(gbrain Layer 1 — unified pitch locked Dec 10, 2026)*
> **Status:** Scope Locked · EGM-Hardened · Fresh Repo · Zero GenAI
> **Target Event:** [BuildGood Ramadan Global Buildathon 2026](https://build.launchgood.com/guide) — **Social Good Track**
> **Deadline:** Sunday, Dec 13, 2026 at 11:59 PM EST *(Monday, Dec 14 at 10:29 AM IST)*

## 1. The Unified Pitch ("From the 2-Hour Janazah to a 12-Month Safety Net")

> *"When a sole breadwinner passes away, the neighborhood shows up for the 2-hour Janazah—and then goes home. A self-respecting family slips into poverty overnight. **Mahalla** turns a borderless neighborhood Janazah alert into a dignified, zone-verified 12-month community safety net—letting anyone, anywhere take a ₹100–₹1,500 monthly slot (groceries, school fees, rent) coordinated and transparently documented by existing local mahalla & trust zone reps, with instant Sadaqah Jariyah and Zakat-ul-Fitr built in."*

## 2. Why This Wins BuildGood Social Good

1. **Proven Market Gap:** Existing Google Play Janazah apps ([Janaza: Funeral Prayer Alerts](https://play.google.com/store/apps/details?id=com.cdm.janaza&hl=en_IN), [Janaza Online](https://play.google.com/store/apps/details?id=com.janazaonline.janazaui&hl=en_SG)) are geo-blocked in India (*"Not available in your country"*) and stop at a notification.
2. **Plug-In Distribution via Existing Trusts & Mahallas:** Indian trusts, masjids, and NGOs already have zone reps distributing monthly grocery kits offline—what they lack is a **transparent, documented funding rail** so anyone from anywhere with ₹100 or ₹500 to spare can fill a concrete monthly slot and see proof of distribution.
3. **One Cohesive Emotional Loop (3.5-Min Demo Ready):**
   - **Tab 1 — Janazah Radar (`/`):** Live borderless funeral alerts, 40/100 Sunnah attendance bar, 2-person confirmation, WhatsApp share card, **Quran Foundation Surah Al-Fatihah 4-Takbir Guide**, and a direct **Sole-Breadwinner Care Plan** banner when activated by a Zone Rep.
   - **Tab 2 — Care Plans & Collective Funds (`/care`):** Claimable monthly care slots (*Grocery Kit ₹1,000/mo*, *School Fees ₹1,500/mo*, *Rent Shield ₹500/mo*, *Collective Zone Pool ₹100/₹500/mo*), **Zakat-ul-Fitr *saa'* calculator**, and live **LaunchGood API** (`Sadaqah Jariyah` + `zakatVerified=true`) campaigns.
   - **Tab 3 — Transparency Ledger (`/ledger`):** Public, well-documented **Sadaqah & Distribution Audit Log** showing every zone's monthly goal, active commitments, and Zone-Rep verified kit deliveries (zero recipient PII!) + **ThriveDesk** verification/onboarding widget for new masjids and trusts.

*(Post-Buildathon Roadmap — Parked Until Monday Dec 14: Coimbatore Halal Transparency tab and full Prayer/Qibla suite when graduating to Saff's standalone domain.)*

## 3. Architectural Decision Records (ADRs)

| ID | Decision | Rationale |
| :--- | :--- | :--- |
| **ADR-01** | **Fresh Repo (`Mahalla`) -> Graduates to `Saff` Post-Event** | Complies strictly with BuildGood originality rules; preserves ownership for standalone domain launch after judging. |
| **ADR-02** | **Zero GenAI / Pure Deterministic Stack** | Fast, predictable, zero hallucination or LLM failure risk during live judging. |
| **ADR-03** | **Zone-Rep Trust Layer (`profiles.role = 'zone_rep'`)** | Only verified Zone Reps / Mosque Reps can attach a Sole-Breadwinner Care Plan to a Janazah, create Care Plans/Zone Funds, or log Distribution Proofs—preventing fake charity spam. |
| **ADR-04** | **Zero Recipient PII (Ta'affuf / Dignity Rule)** | Never store or display family names, phones, addresses, or photos. Cards display only anonymous codes (`#CBE-06`), household profile (`Widow + 3 school-age children`), and the vouching Zone Rep/Trust. |
| **ADR-05** | **Anyone-From-Anywhere Commitment Ledger + LaunchGood API** | Local monthly slots (`₹100`, `₹500`, `₹1,000`, `₹1,500`) run on an auditable commitment ledger with zero payment-gateway friction before Sunday; instant online giving routes via server-side **LaunchGood API** (14-min token cache + labeled fallback). |
| **ADR-06** | **Quran Foundation Pre-Live Shortcut + ThriveDesk Ops** | Surah Al-Fatihah (Surah 1) works immediately in Quran Foundation's pre-live sandbox for the Janazah 4-Takbir Guide; ThriveDesk handles Zone Rep/Trust onboarding with zero custom ticket code. |
| **ADR-07** | **Relative-Time Seed Data (`NOW() + INTERVAL`)** | Guarantees active Janazah cards and live monthly care goals remain fresh during Sunday Dec 13 judging. |

## 4. Cut-Line & Falsifiable Success Gate (3.5 Days Left)

- **Hard Cut Gate (Saturday, Dec 12 at 12:00 PM IST):** If Tab 1 (`Janazah Radar`) or Tab 2 (`Care Plans & Slots`) has any P0 bug, keep Tab 3 (`Transparency Ledger`) to a clean read-only view of seeded distribution logs and keep Quran Foundation / ThriveDesk on their static fallbacks.
- **Success Test (Saturday, Dec 12 at 8:00 PM IST):** In incognito mobile (`390x844`), a judge can (1) view an active Janazah with zero login, RSVP anonymously to push the 40/100 bar, and open the Surah Al-Fatihah 4-Takbir Guide, (2) click **Demo Judge Login** (`zone_rep`), post a Janazah with **"Sole Breadwinner Care Plan"** linked, (3) jump to `/care`, commit `₹500/mo × 6 months` or claim a `₹1,000/mo Grocery Kit` slot, calculate Zakat-ul-Fitr, and browse LaunchGood Zakat campaigns, and (4) inspect the documented audit trail on `/ledger` and log a verified kit delivery.
