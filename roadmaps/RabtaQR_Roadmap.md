# RabtaQR — Master Roadmap
### Updated Status + Safety/Emergency Features Addition

---

## ✅ Completed So Far

### Phase 0 — Foundation ✅
- Node.js, PostgreSQL setup
- Database (`qrwork`) — tables: `users`, `vehicles`, `qr_tags`, `subscriptions`, `payments`, `bot_messages`, `admins`, `scan_logs`
- Backend–database connection

### Phase 1 — Authentication ✅
- Register / Login API (bcrypt + JWT)
- **Real email verification** — verification link bheji jati hai (Gmail SMTP/Nodemailer)
- Email domain validation (DNS MX check — fake/typo domains reject hoti hain)
- Resend verification flow
- Login block hoti hai jab tak email verify na ho

### Phase 2 — Vehicle & QR Core ✅
- Vehicle Add/Edit/Delete
- QR Generate (ek vehicle = ek hi QR, dobara nahi banta)
- Public Scan Page (`/t/[token]`)
- Protected routes

### Phase 3 — Admin Panel ✅ (functionality complete, theme baaki)
- Admin login (alag `admins` table)
- Users: search, Edit, Suspend/Activate, Delete
- Vehicles & QR: search, Activate/Deactivate
- Analytics: live 7-din scan trend, status pie charts, top scanned bar chart

### Design System ✅
- **Homepage** — RabtaQR marketing site (hero, features, pricing, FAQ)
- **Login / Register / Verify Email** — purple/violet theme, homepage se match
- **User Dashboard** — poori tarah reskin + enhanced:
  - Sidebar layout (Overview / My Vehicles / Settings)
  - Stats cards, vehicle search
  - Per-vehicle scan activity + Overview ka combined "Recent Activity" feed
  - QR panel: Copy Link, Print, Download
  - Top-right avatar dropdown (Settings + Logout)
  - Profile editing (naam/phone)

---

## 🔄 Abhi Ka Immediate Next Step

- [ ] **Admin Panel Theme** — abhi bhi purani navy theme hai, RabtaQR purple/violet mein reskin karna baaki hai (design series ka aakhri hissa)

---

## ⬜ Core Platform Roadmap (Baaki)

### Phase 4 — WhatsApp/SMS Bot
- Meta WhatsApp Business API integration
- Scan page se message → Bot → Owner
- Owner ka reply → Bot → wapas scanner tak

### Phase 5 — Subscriptions & Payments
- Plans (Monthly/Yearly) — schema already hai, logic/UI baaki
- JazzCash/Easypaisa/PayFast integration
- Auto-renewal reminders, billing history

### Phase 6 — Security & Polish
- Rate limiting (abhi koi limit nahi)
- Input validation strengthen karna
- Mobile responsive testing

### Phase 7 — Deployment
- Railway (staging), Hostinger VPS (production)
- Domain + SSL

---

## 🆕 Safety & Emergency Features (Naya Addition)

*(NGF132/Sampark jaisi apps se inspired — analysis is conversation mein hui)*

### 🟢 Group 1 — Quick Wins (Bot Ke Bina Ban Sakte Hain)
- [ ] **Emergency Contacts** — naya table + Settings mein UI (up to 4 contacts)
- [ ] **Vehicle Lost/Stolen Mode** — vehicle pe toggle + scan page pe warning banner
- [ ] **Live Location** — browser geolocation API (scan/SOS ke waqt)

### 🟡 Group 2 — Bot Foundation Chahiye
- [ ] **WhatsApp/SMS Bot** (Phase 4 wahi hai) — foundation sabke liye zaroori
- [ ] **Instant Scan Alert** — scan hote hi owner ko turant notify (bot ka simplest use)
- [ ] **SOS Emergency** — special button, high-priority alert owner + emergency contacts ko

### 🔴 Group 3 — Bare/Costly Kaam (Baad Mein)
- [ ] **Masked/Private Calling** — Twilio Voice jaisi service, per-minute cost
- [ ] **AI Emergency Assistant** — Claude/OpenAI API integration, per-request cost
- [ ] **Roadside Assistance** — mechanic/tow directory ya partnership

---

## 📋 Suggested Full Build Order

| # | Kaam | Group |
|---|---|---|
| 1 | Admin Panel theme | Design series (aakhri) |
| 2 | Emergency Contacts + Lost/Stolen Mode + Live Location | Safety Group 1 |
| 3 | WhatsApp/SMS Bot | Phase 4 / Safety Group 2 |
| 4 | Instant Scan Alert + SOS Emergency | Safety Group 2 |
| 5 | Subscriptions & Payments | Phase 5 |
| 6 | Security & Polish | Phase 6 |
| 7 | Deployment | Phase 7 |
| 8 | Masked Calling, AI Assistant, Roadside Assistance | Safety Group 3 (post-launch) |

---

## Progress Snapshot

```
[■■■■■■■■■■■■■■■■■■■■■■■□□□□□□□□□□□□□□□□□] Core: ~70%
[■■□□□□□□□□□□□□□□□□□□□□□□□□□□□□□□□□□□□□□□] Safety Features: ~10%
```

*Ye document purane `RabtaTag_Roadmap.md` ki jagah use karein — is mein current progress aur naya safety features plan dono shamil hain.*
