-- Saved articles: snapshots of a conversion result, one per (owner, source URL).
create table public.saved_articles (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  url text not null,
  title text not null,
  author text not null default '',
  markdown text not null,
  saved_at timestamptz not null default now(),

  primary key (id),
  unique (user_id, url)
);

-- The list reads one owner's rows newest first.
create index saved_articles_user_saved_at_idx on public.saved_articles (user_id, saved_at desc);

alter table public.saved_articles enable row level security;

revoke all on public.saved_articles from anon, authenticated;
grant select, insert, update, delete on public.saved_articles to authenticated;

create policy "Users can view their own saved articles"
on public.saved_articles for select
to authenticated
using ( (select auth.uid()) = user_id );

create policy "Users can save their own articles"
on public.saved_articles for insert
to authenticated
with check ( (select auth.uid()) = user_id );

create policy "Users can update their own saved articles"
on public.saved_articles for update
to authenticated
using ( (select auth.uid()) = user_id )
with check ( (select auth.uid()) = user_id );

create policy "Users can delete their own saved articles"
on public.saved_articles for delete
to authenticated
using ( (select auth.uid()) = user_id );
