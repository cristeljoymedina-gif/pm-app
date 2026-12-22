# Project and Task Management System (App #8)

## Record fields
- Project: name*, description
- Task: title*, description, project*, priority, status, deadline*

## Setup
1. Install Node.js LTS, VS Code and Expo Go (or an emulator).
2. Create the app and install packages:

       npx create-expo-app@latest pm-app --template blank
       cd pm-app
       npx expo install @supabase/supabase-js @react-native-async-storage/async-storage react-native-url-polyfill @react-navigation/native @react-navigation/native-stack react-native-screens react-native-safe-area-context

3. Copy `App.js`, `src/`, `supabase/` and `.env.example` from the zip into `pm-app` (replace App.js).
4. At supabase.com create a project. In SQL Editor, run all of `supabase/schema.sql` once.
5. For easy testing, turn off "Confirm email" (Authentication, Sign In / Providers, Email).
6. Rename `.env.example` to `.env`. Paste your Project URL and publishable (or anon) key. Never use the secret or service_role key.
7. Run `npx expo start -c`. Scan the QR code, or press `a` (Android emulator) or `i` (iOS simulator, macOS only).

If Expo Go says the SDK is incompatible, use an emulator, or recreate the project with the template for your Expo Go version (`--template blank@sdk-NN`).

## Folders
    App.js              auth-based navigation
    src/lib/            Supabase client, data hook, progress/overdue/filter/delete helpers
    src/components/     shared UI
    src/screens/        the 7 screens
    supabase/schema.sql tables and row level security

## Tests (completion checklist)
| Check | Steps | Expected |
|---|---|---|
| Register and log in | Register user A, log out, log in | Dashboard opens |
| Bad input | Empty fields, mismatched passwords, wrong password, blank project name, date 2026-02-30 | Clear message each time |
| Add, view | Add a project and 2 tasks | Listed; details open |
| Edit | Mark 1 of the 2 tasks Completed | Project shows 50% |
| Delete | Tap Delete, Cancel, then Delete again and confirm | Cancel keeps it; confirm removes it |
| Overdue | Set an unfinished task to yesterday | Flagged; counted on Dashboard. Completing it clears the flag |
| Search, filter | Try text, status, priority, project, overdue | Only matches shown |
| Persistence | Force-close Expo Go, reopen the project | Still logged in; data unchanged |
| Privacy | Log out A, register user B | B sees 0 projects, 0 tasks |
| Privacy again | B adds a project; log back in as A | A cannot see it |
| Logout | Profile, Log out, press Android Back | Login screen; no way back in |

In Supabase Table Editor, confirm both tables show RLS enabled. The Table Editor itself shows all users' rows; that is normal for the project owner.

## Common errors
- "supabaseUrl is required": `.env` is missing or misnamed; restart with `-c`.
- "Could not find the table" or "permission denied": run `schema.sql` in the same project as your URL.
- "Network request failed": check the URL and the phone's internet.
