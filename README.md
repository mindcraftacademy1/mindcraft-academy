# Mindcraft Academy

Mobile-first learning platform starter built with React, Vite, and Supabase.

## Current state
- Landing page and student registration/login interface
- Pending-approval screen
- Student course/lesson navigation
- Admin registration review interface
- Supabase client integration placeholder

## Important
This project is **not production-ready until Supabase is configured**. Create the database tables, role and approval policies (Row Level Security), and a secure admin account before accepting real students. Never put a Supabase service-role key in frontend code.

## Run locally
1. Install Node.js.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in your Supabase project URL and anon/publishable key.
4. Run `npm run dev`.

## Deploy
Import this repository into Vercel. Set the same `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` environment variables in Vercel after configuring Supabase.
