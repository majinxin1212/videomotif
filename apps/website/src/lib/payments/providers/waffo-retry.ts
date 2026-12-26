// Only wrap read-only GraphQL operations. Each attempt gets a fresh signature
// and timeout. Never retry creation, refunds or cancellation here.
export function transientLookupError(error: unknown) {
  if (!(error instanceof Error)) return false;
  const status = "status" in error ? error.status : undefined;
  const cause = error.cause as { code?: string } | undefined;
  return (
    error.name === "TimeoutError" ||
    [408, 429, 500, 502, 503, 504].includes(Number(status)) ||
    [
      "ETIMEDOUT",
      "ECONNRESET",
      "EAI_AGAIN",
      "UND_ERR_CONNECT_TIMEOUT",
      "UND_ERR_SOCKET",
      "ECONNREFUSED",
      "ENOTFOUND",
    ].includes(cause?.code ?? "")
  );
}

export async function readWaffo<T>(
  query: () => Promise<T>,
  wait = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms)),
) {
  try {
    return await query();
  } catch (error) {
    if (!transientLookupError(error)) throw error;
    await wait(250 + Math.floor(Math.random() * 250));
    return query();
  }
}
