-- Web push subscriptions for "drop alerts".
-- Written and read only by the server (service role); no public access.
create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  customer_id uuid references profiles(id) on delete set null,
  user_agent text,
  created_at timestamptz not null default now(),
  last_sent_at timestamptz
);

alter table push_subscriptions enable row level security;
-- No policies on purpose: anon and authenticated roles get no access.
