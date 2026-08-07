-- Reconcile the production schema with the fields used by the public clients.
-- This migration is additive and safe to rerun; it does not remove or rewrite
-- existing review or quote data.

create extension if not exists pgcrypto;

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  service text not null,
  website text not null default '',
  submission_id uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rating smallint not null,
  comment text not null,
  image_url text,
  image_path text,
  image_url_legacy text,
  website text not null default '',
  submission_id uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);

alter table public.quotes
  add column if not exists website text not null default '',
  add column if not exists submission_id uuid not null default gen_random_uuid();

alter table public.reviews
  add column if not exists image_path text,
  add column if not exists image_url_legacy text,
  add column if not exists website text not null default '',
  add column if not exists submission_id uuid not null default gen_random_uuid();

create index if not exists quotes_created_at_idx
  on public.quotes (created_at desc);
create index if not exists quotes_phone_created_at_idx
  on public.quotes (phone, created_at desc);
create unique index if not exists quotes_submission_id_uidx
  on public.quotes (submission_id);

create index if not exists reviews_created_at_idx
  on public.reviews (created_at desc);
create index if not exists reviews_name_comment_created_at_idx
  on public.reviews (name, comment, created_at desc);
create unique index if not exists reviews_submission_id_uidx
  on public.reviews (submission_id);

alter table public.quotes enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "quotes_insert_public" on public.quotes;
create policy "quotes_insert_public"
  on public.quotes for insert
  to anon, authenticated
  with check (
    website = ''
    and name = btrim(name)
    and phone = btrim(phone)
    and service = btrim(service)
    and char_length(name) between 1 and 80
    and char_length(phone) between 8 and 40
    and char_length(service) between 1 and 1000
  );

drop policy if exists "reviews_read_public" on public.reviews;
create policy "reviews_read_public"
  on public.reviews for select
  to anon, authenticated
  using (true);

drop policy if exists "reviews_insert_public" on public.reviews;
create policy "reviews_insert_public"
  on public.reviews for insert
  to anon, authenticated
  with check (
    website = ''
    and name = btrim(name)
    and comment = btrim(comment)
    and char_length(name) between 1 and 80
    and rating between 1 and 5
    and char_length(comment) between 1 and 500
    and image_url is null
    and (
      image_path is null
      or image_path ~ '^reviews/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|gif)$'
    )
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'review-images',
  'review-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "review_images_read_public" on storage.objects;
create policy "review_images_read_public"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'review-images');

drop policy if exists "review_images_insert_public" on storage.objects;
create policy "review_images_insert_public"
  on storage.objects for insert
  to anon, authenticated
  with check (
    bucket_id = 'review-images'
    and name ~ '^reviews/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|gif)$'
  );
