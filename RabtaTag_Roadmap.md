# RabtaTag — Development Roadmap
### Solo Developer • Full Professional Build

---

## Day 1 — Kaam jo AAJ start karne hain (code se pehle)

Ye cheezein **lambi approval time** leti hain, isliye inhe abhi start karein — coding ke saath saath parallel chalengi.

- [ ] **Domain register karein** (e.g. rabtatag.com.pk ya rabtatag.pk) — Namecheap, Hostinger, ya PKNIC se
- [ ] **Business registration** — sole proprietorship kam se kam (NTN/FBR). JazzCash, Easypaisa, aur PayFast **merchant accounts** business documents maangte hain, isliye ye pehle shuru karein
- [ ] **WhatsApp Business API apply karein** (Meta Cloud API) — ye sabse zyada time lene wala step hai (1–3 hafte approval). **Isay abhi apply kar dein**, chahe coding baad mein shuru karein
- [ ] **JazzCash / Easypaisa merchant account** apply karein (business docs ke saath)
- [ ] GitHub account/repo bana lein — code yahin track hoga

> **Tip:** Agar Meta Business verification mein deri ho, to shuru mein **Twilio WhatsApp Sandbox** se development/testing kar sakte hain, aur baad mein Meta API pe switch kar lein.

---

## Phase 0 — Foundation (Week 1)

- [ ] Local dev environment set up: Node.js, PostgreSQL, VS Code, Git
- [ ] Project structure banayein (jaisa PDF mein diya — `client/`, `server/`, `database/`, `docs/`)
- [ ] Database schema ko actual SQL/migration files mein likhein (Users, Vehicles, QR Tags, Subscriptions, Payments, Bot Messages)
- [ ] Next.js (frontend) + Express (backend) basic boilerplate banayein, dono ko connect karein
- [ ] Railway pe free staging project bana lein (testing ke liye)

**Seekhna ho to:** Next.js + TypeScript basics, Express routing, PostgreSQL/SQL fundamentals — official docs se shuru karein.

---

## Phase 1 — Authentication (Week 2)

- [ ] Signup / Login / Logout APIs
- [ ] JWT tokens + bcrypt password hashing
- [ ] Protected route middleware (login required pages)
- [ ] Subscriber dashboard ka basic shell (khali dashboard, sirf navigation)

---

## Phase 2 — Vehicle & QR Core (Week 3)

- [ ] Vehicle Add/Edit/Delete (CRUD)
- [ ] QR code generation (`qrcode` npm package se)
- [ ] Unique QR token system — QR sirf short token store kare, poora data nahi
- [ ] Public scan page (`/t/:token`) — bina login ke khulay, vehicle/owner se link ho

---

## Phase 3 — WhatsApp/SMS Bot (Week 4–5)

*(Yeh sabse critical aur naya part hai — extra time dein)*

- [ ] Meta WhatsApp API approve hote hi webhook setup karein
- [ ] Scan page se message bhejne ka form banayein
- [ ] Bot logic: scanner ka message → owner ko WhatsApp/SMS
- [ ] Owner ka reply → wapas scanner tak relay (session/token based)
- [ ] SMS fallback add karein (agar WhatsApp fail ho)
- [ ] Real phone numbers se end-to-end test karein

---

## Phase 4 — Subscriptions & Payments (Week 6–7)

- [ ] Subscription plans DB mein define karein (Monthly/Yearly)
- [ ] JazzCash/Easypaisa/PayFast integration
- [ ] Payment webhook handling (success/fail confirmation)
- [ ] Auto-renewal aur expiry logic
- [ ] Billing history page (user dashboard mein)

---

## Phase 5 — Super Admin Panel (Week 8)

- [ ] Separate admin login/role
- [ ] Users, Subscriptions, Payments management pages
- [ ] QR Tags management (deactivate/reissue)
- [ ] Bot message logs viewer
- [ ] Reports/Analytics (revenue, active users, scans)

---

## Phase 6 — Security & Polish (Week 9)

- [ ] Rate limiting (scan/bot endpoints pe zaroor)
- [ ] Input validation har API pe
- [ ] XSS/CSRF protection
- [ ] UI polish, mobile responsive check, error states

---

## Phase 7 — Deployment & Launch (Week 10)

- [ ] Staging: Railway pe final test
- [ ] Production: Hostinger VPS + Nginx + PostgreSQL + SSL
- [ ] Domain DNS point karein
- [ ] Soft launch — chand friends/family ko test karwayein pehle

---

## Zaroori Decisions (coding shuru karne se pehle lock karein)

| Decision | Options | Suggestion |
|---|---|---|
| WhatsApp Bot Provider | Meta Cloud API vs Twilio | Meta (free per-message hai, lekin approval slow); Twilio fast setup, per-message cost |
| Payment Gateway | JazzCash / Easypaisa / PayFast | Shuru mein ek se start karein (JazzCash sabse common), baad mein baaki add karein |
| Hosting | Railway (test) → Hostinger VPS (prod) | Jaisa PDF mein hai, wahi theek hai |

---

## Progress Track Karne Ka Tareeqa

GitHub Projects ya Trello pe board banayein, columns:
`Backlog → In Progress → Testing → Done`

Har Phase (0–7) ko ek card/milestone bana dein, aur har checklist item ko sub-task.

---

*Is roadmap ko RabtaTag Proposal PDF ke saath rakhein — PDF "kya banana hai" bataata hai, ye roadmap "kaise aur kis order mein banana hai" bataata hai.*
