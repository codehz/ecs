import type { EntityId } from "../entity";

export function sortComponentTypesInPlace(types: EntityId<any>[]): void {
  if (types.length > 1) types.sort((a, b) => a - b);
}

/**
 * Normalize component type collections into a stable ascending order.
 * This keeps cache keys and archetype signatures deterministic.
 */
export function normalizeComponentTypes(componentTypes: Iterable<EntityId<any>>): EntityId<any>[] {
  const sorted = [...componentTypes];
  sortComponentTypesInPlace(sorted);
  return sorted;
}
