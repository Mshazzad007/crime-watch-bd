# Crime Watch BD — Supabase Backend Setup

## 1. Run Schema & Policies
1. Create a Supabase project (or open your existing project).
2. Open **SQL Editor** and run [`supabase/schema.sql`](./schema.sql).
   This creates:
   - Tables: `profiles`, `reports`, `report_attachments`, `audit_logs`
   - Division-scope RBAC helper functions & strict RLS policies
   - Atomic RPCs (`submit_citizen_report`, `lookup_report_by_tracking_id`, `moderate_update_report_status`, `moderate_toggle_attachment_publish_safe`, `super_admin_register_admin`, `super_admin_set_admin_status`, `super_admin_delete_admin`)
   - Private `report-evidence` Storage bucket + policies

## 2. Bootstrap the First Super Admin
1. In **Supabase Dashboard → Authentication → Users**, create a user (email + password) with **Auto Confirm** enabled.
2. Copy that user's UUID from **Authentication → Users**, and run in **SQL Editor**:

```sql
insert into public.profiles (id, admin_code, name, email, role, division_scope, scope_label, status)
values (
  '<USER_UUID>',
  'SUP-001',
  'Root Administrator',
  'superadmin@crimewatchbd.org',
  'super_admin',
  'ALL',
  'সারা বাংলাদেশ',
  'Active'
);
```

## 3. Configure Frontend Environment
Copy your Project URL and `anon` public key into `frontend/.env`:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

> Note: Keep `frontend/.env` untracked (`.gitignore` already ignores `.env` and `.env.*` except `.env.example`).
