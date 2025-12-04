# ScamDunk (Gemini 3 Pro Version)

**Repository:** [https://github.com/Elimiz21/scam-dunk-re-write-gemini-3](https://github.com/Elimiz21/scam-dunk-re-write-gemini-3)

**ScamDunk** is an institutional-grade financial risk analysis tool designed for retail traders. It leverages real-time market data and Generative AI to detect financial fraud, pump-and-dump schemes, and manipulative sales tactics in stock pitches (DMs, emails, newsletters).

## 🚀 Live Demo
*Deploy this project to Vercel to view the live application.*

## ✨ Features

- **Real-Time Market Data**: Fetches live price, volume, and market cap data via Yahoo Finance to validate asset legitimacy.
- **AI Risk Engine**: Uses Google Gemini (Pro/Flash) to analyze unstructured text for behavioral red flags (urgency, scarcity, guaranteed returns).
- **Deterministic Scoring**: Calculates a weighted risk score based on structural factors (Nano-cap, OTC exchange, Low Liquidity).
- **User Accounts**: Supabase Authentication (Magic Link) for secure user management.
- **Freemium Model**: 
  - **Free Tier**: Limited monthly scans.
  - **Pro Tier**: Increased limits via PayPal subscription integration.
- **Security**: Row Level Security (RLS) ensures users can only access their own usage data.

## 🛠 Tech Stack

- **Frontend**: React 19 (ES Modules), Tailwind CSS, Lucide Icons.
- **Backend**: Vercel Serverless Functions (Node.js).
- **Database**: Supabase (PostgreSQL + Auth).
- **AI**: Google GenAI SDK (`@google/genai`).
- **Payments**: PayPal React SDK.
- **Data**: `yahoo-finance2` library.

## 📂 Project Structure

```
/
├── api/                  # Serverless Functions (Backend)
│   └── check.ts          # Main analysis endpoint (Yahoo + Gemini)
├── components/           # Reusable UI Components
│   ├── Layout.tsx        # App Shell & Navigation
│   └── RiskBadge.tsx     # Visual risk indicator
├── lib/                  # Shared Utilities
│   ├── auth.ts           # Supabase Auth wrappers
│   ├── constants.ts      # Config constants (Limits, Pricing)
│   ├── scoring.ts        # Deterministic Risk Logic
│   └── supabase.ts       # Supabase Client setup
├── pages/                # Application Views
│   ├── LandingPage.tsx   # Marketing & Login
│   ├── DashboardPage.tsx # Main Scanner Interface
│   └── AccountPage.tsx   # Billing & Usage
├── types.ts              # TypeScript Definitions
├── index.html            # Entry point & Import Maps
└── metadata.json         # App Metadata
└── package.json          # Backend Dependencies
```

## ⚡ Setup & Deployment

### 1. Environment Variables
Create a `.env` file or configure these in your Vercel project:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Payment Gateway
NEXT_PUBLIC_PAYPAL_CLIENT_ID=your_paypal_client_id

# Backend Secrets (Vercel Only)
GEMINI_API_KEY=your_google_gemini_api_key
```

### 2. Database Setup (Supabase)
Run the following SQL in your Supabase SQL Editor to set up tables and triggers:

```sql
-- Profiles Table
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  plan text default 'FREE',
  payment_status text default 'NONE',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Usage Logs Table
create table public.usage_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  month_key text not null,
  scan_count int default 0,
  unique(user_id, month_key)
);

-- RLS Policies
alter table public.profiles enable row level security;
alter table public.usage_logs enable row level security;

create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can view own usage" on usage_logs for select using (auth.uid() = user_id);
create policy "Users can update own usage" on usage_logs for update using (auth.uid() = user_id);
create policy "Users can insert own usage" on usage_logs for insert with check (auth.uid() = user_id);

-- Auto-create Profile Trigger
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

## 📝 License
Proprietary. Copyright © 2025 ScamDunk.# scam-dunk-re-write-gemini-3
