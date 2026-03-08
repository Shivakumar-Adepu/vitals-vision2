

# Vitals-Vision AI — Full-Stack Build Plan

This is a comprehensive build covering authentication, new pages, analytics, notification settings, and Supabase backend integration. The work breaks into 7 phases.

---

## Phase 1: Connect Lovable Cloud + Database Schema

**Enable Lovable Cloud** and create the following tables:

- **profiles** — `id (uuid, FK auth.users)`, `full_name`, `role`, `avatar_url`, `created_at`
- **user_roles** — `id`, `user_id (FK auth.users)`, `role (app_role enum: admin, moderator, user)`
- **alert_logs** — `id`, `user_id`, `alert_type (Fall/Seizure/Respiratory)`, `confidence`, `status (Pending/Resolved)`, `priority`, `room_number`, `patient_id`, `created_at`, `resolved_at`
- **vitals_history** — `id`, `user_id`, `respiratory_rate`, `heart_rate`, `movement_score`, `timestamp`
- **notification_settings** — `id`, `user_id`, `muted`, `fall_threshold`, `seizure_threshold`, `respiratory_threshold`, `email_alerts`, `push_alerts`

RLS policies on all tables: users can only read/write their own data. Admin role check via `has_role()` security definer function.

Auto-create profile trigger on signup.

---

## Phase 2: Authentication (Sign-up / Login)

**New files:**
- `src/pages/Auth.tsx` — Login/Signup form with email+password, toggle between modes
- `src/hooks/useAuth.ts` — Wraps Supabase auth (`onAuthStateChange`, `signUp`, `signInWithPassword`, `signOut`, `resetPasswordForEmail`)
- `src/pages/ResetPassword.tsx` — Password reset page (handles `type=recovery` URL hash)
- `src/components/ProtectedRoute.tsx` — Redirects unauthenticated users to `/auth`

**Routes update** in `App.tsx`:
- `/auth` — public
- `/reset-password` — public
- All other routes wrapped in `ProtectedRoute`

**Header update**: Add user avatar, logout button, navigation links.

---

## Phase 3: Landing Page

**New file:** `src/pages/Landing.tsx`

- Hero section: "Vitals-Vision AI — Non-invasive Patient Monitoring"
- Feature cards: Fall Detection, Privacy-Preserving, Real-Time Alerts, Analytics
- CTA buttons: "Get Started" → `/auth`, "View Dashboard" → `/` (if logged in)
- Dark medical aesthetic with existing color scheme

**Route**: `/landing` (public), redirect `/` to landing if not authenticated, to dashboard if authenticated.

---

## Phase 4: Analytics Page

**New files:**
- `src/pages/Analytics.tsx`
- `src/components/analytics/VitalsHistoryChart.tsx` — Line chart for respiratory/heart rate over time (Recharts)
- `src/components/analytics/FallHistoryChart.tsx` — Bar chart of fall events by day/week
- `src/components/analytics/AlertSummaryCards.tsx` — Total falls, seizures, respiratory alerts, avg confidence
- `src/components/analytics/EmergencyTimeline.tsx` — Chronological timeline of emergency events

Data sourced from `alert_logs` and `vitals_history` tables. Date range picker for filtering.

**Route**: `/analytics` (protected)

---

## Phase 5: Notification Settings Page

**New files:**
- `src/pages/Settings.tsx`
- `src/components/settings/NotificationSettings.tsx`
- `src/components/settings/AlertThresholds.tsx`

**Features:**
- Toggle mute all notifications
- Per-alert-type threshold sliders (confidence % to trigger alert)
- Email/push notification toggles
- Save to `notification_settings` table via Supabase

**Route**: `/settings` (protected)

---

## Phase 6: Persist Alerts to Database

Update `useAlertWebSocket.ts` to:
- Write incoming alerts to `alert_logs` table
- Read historical alerts from DB on page load
- `resolveAlert` updates status in DB

Update `useMockAI.ts` to optionally persist vitals to `vitals_history` table.

---

## Phase 7: Navigation + Polish

**Update Header** with navigation links:
- Dashboard, Camera, Alerts, Analytics, Settings
- Mobile hamburger menu
- User profile dropdown (avatar, name, logout)

**New file:** `src/components/dashboard/Navigation.tsx` — Responsive nav bar

**Band Straps page** (`/band-straps`): Placeholder page for future wearable device integration with device pairing UI mockup.

---

## Technical Notes

- Supabase client will be auto-configured via Lovable Cloud connection
- All DB operations use typed Supabase client (no raw SQL)
- RLS + `has_role()` function for admin access patterns
- Existing MediaPipe pose detection, QR code pairing, and WebSocket alert system remain unchanged
- All new pages follow existing dark medical aesthetic (Slate/Zinc, Times New Roman headings, Inter body)

