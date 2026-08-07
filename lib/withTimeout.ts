export class RequestTimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RequestTimeoutError";
  }
}

type AbortableOperation<T> = (signal: AbortSignal) => PromiseLike<T>;

export function withTimeout<T>(
  operation: PromiseLike<T> | AbortableOperation<T>,
  timeoutMs: number,
  message: string,
): Promise<T> {
  const controller = new AbortController();
  const promise =
    typeof operation === "function" ? operation(controller.signal) : operation;
  let timeoutId: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new RequestTimeoutError(message));
      controller.abort();
    }, timeoutMs);
  });

  return Promise.race([promise, timeout]).finally(() =>
    clearTimeout(timeoutId),
  );
}
