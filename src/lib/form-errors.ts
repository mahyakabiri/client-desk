import type { ZodError } from "zod";

export interface ActionState {
  errors?: Partial<Record<string, string>>;
  formError?: string;
}

/** First error message per field, keyed by the top-level path segment. */
export function fieldErrorsFromZod(error: ZodError): Partial<Record<string, string>> {
  const result: Partial<Record<string, string>> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in result)) result[key] = issue.message;
  }
  return result;
}
