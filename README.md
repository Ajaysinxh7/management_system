## College Management System

A full-stack starter for a role-based college portal built with Next.js App Router, MongoDB, and Mongoose. Students, teachers, and admins share a single login page. After authentication the app enforces RBAC so every role can only access the correct resources, while admins gain user-management tools.

### Tech stack
- Next.js 16 (App Router, server components)
- Mongoose + MongoDB Atlas/local
- NextAuth Credentials Provider (JWT sessions)
- MUI 7 for UI components
- SWR for client-side data fetching

## Features
- 🔐 Authentication via institutional email + password
- 🎯 Role-based authorization (student, teacher, admin)
- 👋 Personalized dashboard that surfaces the user’s profile
- 🛎️ Admin-only CRUD UI for managing portal accounts
- 🧱 Reusable Mongo connection helper, validators, and theme
- 📄 First-admin bootstrap: the first created user is promoted to admin automatically

## Getting started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create environment variables**
   Create `.env.local` in the project root and provide:
   ```bash
   MONGODB_URI="mongodb+srv://<user>:<pass>@cluster/db"
   NEXTAUTH_SECRET="generate-a-long-random-string"
   ```

3. **Seed an initial admin**
   - With the API: send `POST /api/users` with `{ name, email, password, role: "admin" }`. When the collection is empty, this request is allowed without a session and the role is forced to `admin`.
   - Or temporarily set `ALLOW_OPEN_SIGNUP=true` and restart the server (optional extension point).

4. **Run the dev server**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000`.

## App structure

| Path | Purpose |
| --- | --- |
| `lib/db.ts` | Cached Mongo connection helper |
| `lib/auth.ts` | NextAuth credential provider config |
| `app/api/auth/[...nextauth]` | Auth routes handled by NextAuth |
| `app/api/users` | Admin-only CRUD for users |
| `app/api/profile` | Fetches the current user profile |
| `components/` | Login form, admin panel, providers, etc. |
| `app/dashboard` | Authenticated landing page |
| `app/admin/users` | Admin user management UI |

## Authentication & RBAC flow
1. Users sign in on `/` (login page). If already authenticated, they are redirected to `/dashboard`.
2. `NextAuth` issues a JWT session that embeds the role claim. Server components read it via `getServerSession`.
3. Each protected route checks the role before rendering:
   - `/dashboard`: any authenticated role
   - `/admin/users`: admin only, otherwise redirects to `/dashboard`.
4. API routes repeat authorization checks to guard server data as well.

## Testing the flows
- **Login:** After creating users, use their email/password on `/`.
- **Student/Teacher view:** They can only access the dashboard and profile API.
- **Admin view:** They also see the “Manage users” CTA, can open `/admin/users`, create/update/delete users, and the UI keeps the list live via SWR.
- **Sign-out:** Available on dashboard and admin pages.

## Future extensions
- Timetable, attendance, grading modules
- Notifications or email invites when admins create new users
- Audit logs for user actions
- Password reset & MFA

Feel free to build additional modules on top of this foundation. The RBAC pipeline and API layout were designed to stay stable as you add more features. Open an issue or PR if you extend it!***
