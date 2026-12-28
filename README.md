# PlayPath — Toddler Developmental Milestone Tracker (0–5 Years)

## APP NAME
**PlayPath**

## DESCRIPTION
PlayPath is an offline-first mobile and web application built with **React Native, Expo, TypeScript, FastAPI, Supabase PostgreSQL, and SQLite**. It empowers parents and caregivers to track early childhood developmental milestones from **0 to 5 years** across five core domains (*Physical, Cognitive, Language, Social, and Emotional*), explore age-appropriate learning activities, record dated observations with optional photos, and generate child-specific progress reports with PDF export.

---

## 5 FEATURES
1. **Interactive Milestone Garden Dashboard & 5-Domain Explorer**
   - Represents completed milestones as blooming flowers, emerging skills as growing sprouts, and unobserved milestones as seeds across *Physical (Mint Meadow)*, *Cognitive (Sky Observatory)*, *Language (Lavender Grove)*, *Social (Peach Courtyard)*, and *Emotional (Rosewood Sanctuary)*.
2. **Multi-Child Profiles & Isolated Dashboards**
   - Add, edit, and delete multiple children with custom avatars, birth dates, automatically calculated ages, and strictly separated milestone/activity/observation records per child.
3. **Illustrated Learning Activity Library & Rewards**
   - Age- and domain-recommended play activities with materials, step-by-step instructions, estimated duration, favorites, completed history, collectible stars, achievement badges, and confetti celebrations (with reduced-motion support).
4. **Chronological Timeline & Parent Observations**
   - Unified timeline of milestone updates, completed activities, and parent observations with dates, notes, optional photographs, edit/delete controls, and date-range filters.
5. **Analytics, PDF Reports, Offline SQLite & Privacy Controls**
   - Colorful 5-domain bar charts, milestone status distribution, child-specific PDF/text report export, offline SQLite storage with automatic reconnect sync, activity/milestone reminders, DOB masking, and caregiver role permissions.

---

## SEQUENCE OF CODING
1. **Repository Audit & Architecture** — Inspected `Common-Template` structure, configured Expo + React Native + TypeScript for Android & Web in `Source-Code/`.
2. **Pastel UI Design System** — Built `src/theme/` (lavender, mint, peach, sky blue, cream; light/dark mode; shadows; gradients; responsive grid) and reusable `src/components/ui/` primitives.
3. **Onboarding & Authentication** — Implemented illustrated onboarding slides, smooth transitions, Login, Register, Forgot Password, and Supabase Auth integration.
4. **Interactive Garden & 5-Domain Sections** — Built `GardenBed`, `GardenPlantTile`, `DomainGardenSections`, `CategoryExplorerScreen`, and `ChildDashboardScreen`.
5. **Milestone Status & Multi-Child Profiles** — Added *Achieved / Emerging / Not Yet Observed* 3-state tracking with timestamped history and isolated per-child profiles.
6. **Chronological Timeline & Observations** — Built `TimelineScreen` with date/type filters, observation composer, edit/delete, and `expo-image-picker` photo support.
7. **Activity Library, Recommendations & Rewards** — Expanded 0–5y activities, interactive step-by-step `ActivityDetailScreen`, age/domain recommendations, collectible stars, badges, and `CelebrationOverlay`.
8. **Analytics & PDF Reports** — Built `DomainBarChart`, status distribution bar, data filters, and `expo-print` / `expo-sharing` PDF export.
9. **FastAPI Backend & PostgreSQL RLS** — Built modular FastAPI REST APIs (`Source-Code/backend/`) with Pydantic v2 validation, error handling, and Supabase PostgreSQL schema (`schema.sql`) with Row Level Security.
10. **Offline SQLite, Reminders, Privacy & Testing** — Integrated `expo-sqlite` + `@react-native-community/netinfo` reconnect sync, reminders, caregiver permissions, and verified TypeScript + Metro Web bundling.

---

## TECHNICAL ASPECTS
- **Frontend:** React Native, Expo (`~58.1.5`), TypeScript (`strict: true`), React Navigation v7 (Bottom Tabs + Native Stack), `expo-linear-gradient`, `expo-image-picker`, `expo-print`, `expo-sharing`.
- **Offline Persistence & Sync:** `expo-sqlite` (Android/iOS WAL-mode local DB + `sync_queue`) with `AsyncStorage` fallback on Web, and `@react-native-community/netinfo` for automatic reconnect sync.
- **Backend:** Python, FastAPI, Pydantic v2 validation, structured JSON error handlers, and Supabase JWT Bearer verification (`Source-Code/backend/`).
- **Database & Auth:** Supabase Auth + PostgreSQL (`Source-Code/backend/supabase/schema.sql`) with foreign-key cascades, indexes, and Row Level Security (`auth.uid()`).
- **Build & Deployment:** Expo EAS (`Source-Code/eas.json`) configured for Android APK (`preview`) and AAB (`production`), plus Metro Web export.

---

## OUTCOMES
- Parents gain an accessible, offline-first Android and Web companion to understand and monitor early childhood development (0–5 years).
- Encourages daily play-based learning with clear, zero-prep household activities and positive reinforcement.
- Provides structured, shareable PDF developmental summaries to support informed conversations with pediatricians.

---

## END USER
- **Primary:** Parents and primary caregivers of children aged **0–5 years**.
- **Secondary:** Extended family members / caregivers (via role-based *Viewer*, *Contributor*, and *Guardian* permissions) and pediatricians reviewing exported PDF reports.

---

## WORKFLOW
1. **Onboard / Sign In** → Complete illustrated intro and sign in with Supabase Auth (or continue offline as Guest).
2. **Add Child Profile** → Enter name, birth date, and avatar; age and developmental stage are calculated automatically.
3. **Track & Explore** → Tap milestones in the Garden or Milestones tab (*Achieved / Emerging / Not Yet Observed*) and explore age-matched activities.
4. **Record & Celebrate** → Log dated observations with optional photos on the Timeline and earn stars/badges.
5. **Analyze & Export** → Review 5-domain charts on the Reports tab and export a child-specific PDF report.

---

## FEATURE ENHANCEMENT
- Push notifications for scheduled activity and milestone reminders (`expo-notifications`).
- Cloud media storage (Supabase Storage) for observation photographs across devices.
- Pediatrician read-only portal link with time-limited access tokens.
- Multi-language localization for regional parent communities.

---

## Setup & Build Instructions

### 1. Frontend (Android & Web)
```powershell
cd Source-Code
npm install
copy .env.example .env
npm run typecheck
npm run web        # Web preview
npm run android    # Android emulator / Expo Go
```

### 2. FastAPI Backend & Supabase
```powershell
cd Source-Code\backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```
Run `Source-Code/backend/supabase/schema.sql` in your Supabase SQL Editor to create tables, indexes, and RLS policies.

### 3. Expo EAS Android APK & AAB Builds
```powershell
cd Source-Code
npx eas login
npx eas build -p android --profile preview      # Generates Android .apk
npx eas build -p android --profile production   # Generates Android .aab
```
Copy downloaded artifacts into `apk/` (see `apk/README.md`).
