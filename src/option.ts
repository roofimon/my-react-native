/**
 * Option<A> — a minimal Maybe/Option monad.
 *
 * Models "a value of type A, or its absence" without using null/undefined in
 * the domain. `flatMap` sequences computations that may produce nothing,
 * short-circuiting on the first absence.
 *
 * Monad laws hold:
 *   left identity:  flatMap(some(a), f)        === f(a)
 *   right identity: flatMap(m, some)           === m
 *   associativity:  flatMap(flatMap(m, f), g)  === flatMap(m, x => flatMap(f(x), g))
 *
 * @format
 */

export type Option<A> =
  | { readonly some: true; readonly value: A }
  | { readonly some: false };

/** unit / return — lift a plain value into a present Option. */
export const some = <A>(value: A): Option<A> => ({ some: true, value });

/** the absent Option. */
export const none: Option<never> = { some: false };

/** functor map — transform the value when present, leaving absence untouched. */
export const map = <A, B>(o: Option<A>, f: (a: A) => B): Option<B> =>
  o.some ? some(f(o.value)) : o;

/** monadic bind — sequence a step that may be absent; first absence wins. */
export const flatMap = <A, B>(
  o: Option<A>,
  f: (a: A) => Option<B>,
): Option<B> => (o.some ? f(o.value) : o);

/** extract the value, or fall back when absent. */
export const getOrElse = <A>(o: Option<A>, fallback: A): A =>
  o.some ? o.value : fallback;

/** collapse an Option into a single value by handling both cases. */
export const fold = <A, B>(
  o: Option<A>,
  onNone: () => B,
  onSome: (a: A) => B,
): B => (o.some ? onSome(o.value) : onNone());

/** type guard — narrows to the present case. */
export const isSome = <A>(o: Option<A>): o is { some: true; value: A } =>
  o.some;

/** true when the Option is absent. */
export const isNone = <A>(o: Option<A>): boolean => !o.some;
