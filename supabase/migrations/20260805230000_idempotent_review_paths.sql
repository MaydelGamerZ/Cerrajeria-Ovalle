alter table public.quotes
  add column if not exists submission_id uuid not null default gen_random_uuid();

alter table public.reviews
  add column if not exists submission_id uuid not null default gen_random_uuid();

alter table public.reviews
  add column if not exists image_path text;

alter table public.reviews
  add column if not exists image_url_legacy text;

-- Keep the original value before transforming it. Trusted Supabase project-host
-- URLs can be converted to the deterministic storage path; unsupported legacy
-- URLs remain preserved in image_url_legacy instead of being discarded.
update public.reviews
set image_url_legacy = image_url
where image_url is not null
  and image_url_legacy is null;

update public.reviews
set image_path = substring(
  image_url from
    '/storage/v1/object/public/review-images/(reviews/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|gif))$'
)
where image_url ~
  '^https://[a-z0-9][a-z0-9-]*\.supabase\.co/storage/v1/object/public/review-images/reviews/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|gif)$';

update public.reviews
set image_url = null
where image_url is not null;

-- Existing rows are preserved/remediated above before enforcing the path-only contract.

alter table public.reviews
  drop constraint if exists reviews_image_path_check;
alter table public.reviews
  add constraint reviews_image_path_check check (
    image_path is null
    or image_path ~ '^reviews/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|gif)$'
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
    and (
      image_path is null
      or image_path ~ '^reviews/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|gif)$'
    )
  );

alter table public.reviews
  drop constraint if exists reviews_image_url_check;
alter table public.reviews
  add constraint reviews_image_url_check check (image_url is null);

alter table public.quotes
  add constraint quotes_public_fields_check check (
    name = btrim(name)
    and phone = btrim(phone)
    and phone ~ '^\+?[0-9 ()-]{8,40}$'
    and length(regexp_replace(phone, '[^0-9]', '', 'g')) >= 8
    and service = btrim(service)
  ) not valid;

alter table public.reviews
  add constraint reviews_public_fields_check check (
    name = btrim(name)
    and comment = btrim(comment)
    and rating between 1 and 5
  ) not valid;

create unique index if not exists quotes_submission_id_uidx
  on public.quotes (submission_id);
create unique index if not exists reviews_submission_id_uidx
  on public.reviews (submission_id);
