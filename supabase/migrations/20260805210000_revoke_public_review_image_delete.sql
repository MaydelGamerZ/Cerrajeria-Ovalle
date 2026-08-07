-- Review image uploads are public, but deletion is intentionally privileged.
-- Failed inserts may leave temporary orphans for a future panel/cron cleanup.
drop policy if exists "review_images_delete_orphans" on storage.objects;
