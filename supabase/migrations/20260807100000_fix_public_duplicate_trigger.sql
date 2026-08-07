-- Keep review and quote duplicate checks isolated so review inserts never
-- resolve the quote-only NEW.phone field.
create or replace function public.reject_recent_public_duplicate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_table_name = 'quotes' then
    perform pg_advisory_xact_lock(hashtextextended(new.phone, 0));

    if exists (
      select 1
      from public.quotes as q
      where q.phone = new.phone
        and q.created_at > now() - interval '10 minutes'
    ) then
      raise exception using
        message = 'duplicate public submission',
        errcode = '23505',
        constraint = 'public_submission_duplicate';
    end if;

    return new;
  elsif tg_table_name = 'reviews' then
    perform pg_advisory_xact_lock(
      hashtextextended((new.name || E'\n' || new.comment)::text, 0)
    );

    if exists (
      select 1
      from public.reviews as r
      where r.name = new.name
        and r.comment = new.comment
        and r.created_at > now() - interval '10 minutes'
    ) then
      raise exception using
        message = 'duplicate public submission',
        errcode = '23505',
        constraint = 'public_submission_duplicate';
    end if;

    return new;
  end if;

  return new;
end;
$$;
