export type AllauthError = {
  message?: string;
  code?: string;
  param?: string;
};

export function formatAuthErrors(errors: unknown, fallback: string): string {
  if (!Array.isArray(errors) || errors.length === 0) return fallback;

  const messages = errors
    .map((item: AllauthError) => item?.message || item?.code)
    .filter((text): text is string => Boolean(text));

  return messages.length ? Array.from(new Set(messages)).join(" ") : fallback;
}
