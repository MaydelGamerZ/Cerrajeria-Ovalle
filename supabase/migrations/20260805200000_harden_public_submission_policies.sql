-- Legacy image_url values are nulled by the later path migration. Do not add
-- the final check here: doing so would make this migration fail on upgrades.

-- Accepted product risk: reviews remain immediately public by requirement.
-- Without authentication or rate limiting, abusive submissions/spam remain possible.

drop policy if exists "quotes_insert_public" on public.quotes;
create policy "quotes_insert_public"
  on public.quotes for insert
  to anon, authenticated
  with check (
    name = btrim(name)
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
    name = btrim(name)
    and comment = btrim(comment)
    and char_length(name) between 1 and 80
    and rating between 1 and 5
    and char_length(comment) between 1 and 500
    and image_url is null
  );

drop policy if exists "review_images_insert_public" on storage.objects;
create policy "review_images_insert_public"
  on storage.objects for insert
  to anon, authenticated
  with check (
    bucket_id = 'review-images'
    and name ~ '^reviews/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|gif)$'
  );

-- Public clients may upload but never delete objects. Temporary orphan files
-- are bounded by deterministic submission paths and require privileged cleanup
-- for objects whose database insert never completed.
