alter table public.quotes
  add column if not exists website text not null default '';

alter table public.reviews
  add column if not exists website text not null default '';

alter table public.quotes
  drop constraint if exists quotes_website_empty_check;
alter table public.quotes
  add constraint quotes_website_empty_check check (website = '');

alter table public.reviews
  drop constraint if exists reviews_website_empty_check;
alter table public.reviews
  add constraint reviews_website_empty_check check (website = '');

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
  );

create or replace function public.reject_recent_public_duplicate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_table_name = 'quotes' then
    perform pg_advisory_xact_lock(hashtextextended(new.phone, 0));
  else
    perform pg_advisory_xact_lock(
      hashtextextended((new.name || E'\n' || new.comment)::text, 0)
    );
  end if;

  if tg_table_name = 'quotes' and exists (
    select 1 from public.quotes
    where phone = new.phone and created_at > now() - interval '10 minutes'
  ) then
    raise exception using
      message = 'duplicate public submission',
      errcode = '23505',
      constraint = 'public_submission_duplicate';
  end if;

  if tg_table_name = 'reviews' and exists (
    select 1 from public.reviews
    where name = new.name and comment = new.comment
      and created_at > now() - interval '10 minutes'
  ) then
    raise exception using
      message = 'duplicate public submission',
      errcode = '23505',
      constraint = 'public_submission_duplicate';
  end if;
  return new;
end;
$$;

drop trigger if exists quotes_public_duplicate_guard on public.quotes;
create trigger quotes_public_duplicate_guard
  before insert on public.quotes
  for each row execute function public.reject_recent_public_duplicate();

drop trigger if exists reviews_public_duplicate_guard on public.reviews;
create trigger reviews_public_duplicate_guard
  before insert on public.reviews
  for each row execute function public.reject_recent_public_duplicate();

create index if not exists quotes_phone_created_at_idx
  on public.quotes (phone, created_at desc);
create index if not exists reviews_name_comment_created_at_idx
  on public.reviews (name, comment, created_at desc);
