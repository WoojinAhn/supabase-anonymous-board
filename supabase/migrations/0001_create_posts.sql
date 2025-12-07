create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  password_hash text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table posts enable row level security;

create policy "posts_select_public" on posts for select using (true);
create policy "posts_insert_public" on posts for insert with check (true);
create policy "posts_update_public" on posts for update using (true);
create policy "posts_delete_public" on posts for delete using (true);

