/**
 * Title validation expressed as a chain of fallible steps.
 *
 * Each rule is `string -> Result<string, string>`. `flatMap` composes them so
 * validation stops at the first failure and the error propagates out — no
 * nested if-guards, no silently dropped input.
 *
 * @format
 */

import { err, flatMap, ok, type Result } from './result';

export const MAX_TITLE_LENGTH = 100;

const trimmed = (raw: string): Result<string, string> => ok(raw.trim());

const nonEmpty = (s: string): Result<string, string> =>
  s.length > 0 ? ok(s) : err('Title cannot be empty');

const withinLength = (s: string): Result<string, string> =>
  s.length <= MAX_TITLE_LENGTH
    ? ok(s)
    : err(`Title must be ${MAX_TITLE_LENGTH} characters or fewer`);

/** Returns the cleaned title, or the first validation error. */
export const validateTitle = (raw: string): Result<string, string> =>
  flatMap(flatMap(trimmed(raw), nonEmpty), withinLength);
