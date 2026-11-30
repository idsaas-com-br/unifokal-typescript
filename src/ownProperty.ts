// the two trusted
// own-property helpers. A key that came from outside (body, header, vendor payload, URL, env) never reads what a
// plain object inherits from Object.prototype (`constructor`, `toString`, `__proto__` and the other nine names of
// ECMA-262 20.1.3). The bodies are fixed: a gate of the development repository fails on any
// other body, so the gate can trust a guard written with `hasOwnKey`.
// `Object.prototype.hasOwnProperty.call` and not `Object.hasOwn`: the widget compiles with lib ES2020 and runs in
// the customer's browser; one text for every package.

/** True only when `key` is an OWN property of `table` (never an inherited one). */
export function hasOwnKey<T extends object>(table: T, key: PropertyKey): key is keyof T {
  return Object.prototype.hasOwnProperty.call(table, key);
}

/** The own value of `key` in `table`, or `undefined` when `key` is absent or only inherited. */
export function ownValue<T extends object>(table: T, key: PropertyKey): T[keyof T] | undefined {
  return Object.prototype.hasOwnProperty.call(table, key) ? table[key as keyof T] : undefined;
}
