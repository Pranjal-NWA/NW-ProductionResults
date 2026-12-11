import { ApiError } from '../api/http';
import type { ProblemDetails } from '../types/auth';

export type FieldErrors = Record<string, string>;

function normalizeKey(key: string) {
  return key.charAt(0).toLowerCase() + key.slice(1);
}

export function getFieldErrors(problem?: ProblemDetails): FieldErrors {
  if (!problem?.errors) {
    return {};
  }


  if (!Array.isArray(problem.errors)) {
    return Object.entries(problem.errors).reduce<FieldErrors>(
      (result, [key, messages]) => {
        if (messages?.length > 0) {
          result[normalizeKey(key)] = messages[0];
        }

        return result;
      },
      {},
    );
  }

  return {};
}

export function getApiErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return error instanceof Error
      ? error.message
      : 'Something went wrong. Please try again.';
  }

  const errors = error.problem?.errors;

  // ASP.NET Identity errors
  //   "Password must be at least 8 characters.",
  //   "Password must contain a digit."

  if (Array.isArray(errors) && errors.length > 0) {
    return errors.join(' ');
  }

  return (
    error.problem?.detail ??
    error.problem?.title ??
    error.message ??
    'Something went wrong. Please try again.'
  );
}

export function getValidationErrors(error: unknown): FieldErrors {
  if (!(error instanceof ApiError)) {
    return {};
  }

  return getFieldErrors(error.problem);
}