export function hasSupabaseEnv() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim(),
  );
}

export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    );
  }

  return { url, key };
}

export function getReviewImageUrl(path: string | null | undefined) {
  if (!path || !/^reviews\/[0-9a-f-]+\.(jpg|jpeg|png|webp|gif)$/i.test(path)) {
    return undefined;
  }

  const { url } = getSupabaseEnv();
  return `${url.replace(/\/+$/, "")}/storage/v1/object/public/review-images/${path}`;
}
