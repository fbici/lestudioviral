// PostgREST returns unique to-one embeds as objects. Accept older array
// responses too, without treating a missing relation as an empty product.
export function oneRelation<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}
