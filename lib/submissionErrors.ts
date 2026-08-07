export type SubmissionError = {
  code?: string;
  message?: string;
  details?: string;
  hint?: string;
};

export function isDuplicateSubmissionError(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("code" in error)) return false;
  return (error as SubmissionError).code === "23505";
}

export function reportSubmissionEvent(
  event: string,
  context: Record<string, string | boolean | undefined>,
  error?: unknown,
) {
  const details =
    error && typeof error === "object"
      ? {
          code: "code" in error ? String(error.code ?? "") : undefined,
          message: "message" in error ? String(error.message ?? "") : undefined,
          details: "details" in error ? String(error.details ?? "") : undefined,
        }
      : undefined;
  console.warn("public_submission_event", {
    event,
    ...context,
    error: details,
  });
}
