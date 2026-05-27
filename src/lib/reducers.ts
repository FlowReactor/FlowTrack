export function replaceReducer<T>(_previous: T, next: T | ((previous: T) => T)): T {
  return typeof next === 'function' ? (next as (previous: T) => T)(_previous) : next
}
