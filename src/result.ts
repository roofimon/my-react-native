/**
 * Result<E, A> — a minimal Either/Result monad.
 *
 * Models "a value of type A, or a failure of type E". `flatMap` sequences
 * computations that may fail, short-circuiting on the first error.
 *
 * Monad laws hold:
 *   left identity:  flatMap(ok(a), f)      === f(a)
 *   right identity: flatMap(m, ok)         === m
 *   associativity:  flatMap(flatMap(m, f), g) === flatMap(m, x => flatMap(f(x), g))
 *
 * @format
 */

export type Result<E, A> =
  | { readonly ok: true; readonly value: A }
  | { readonly ok: false; readonly error: E };

/** unit / return — lift a plain value into a successful Result. */
export const ok = <A>(value: A): Result<never, A> => ({ ok: true, value });

/** lift a failure into a Result. */
export const err = <E>(error: E): Result<E, never> => ({ ok: false, error });

/** functor map — transform the success value, leaving errors untouched. */
export const map = <E, A, B>(r: Result<E, A>, f: (a: A) => B): Result<E, B> =>
  r.ok ? ok(f(r.value)) : r;

/** monadic bind — sequence a fallible step; first error wins. */
export const flatMap = <E, A, B>(
  r: Result<E, A>,
  f: (a: A) => Result<E, B>,
): Result<E, B> => (r.ok ? f(r.value) : r);

/** collapse a Result into a single value by handling both cases. */
export const fold = <E, A, B>(
  r: Result<E, A>,
  onError: (e: E) => B,
  onOk: (a: A) => B,
): B => (r.ok ? onOk(r.value) : onError(r.error));
