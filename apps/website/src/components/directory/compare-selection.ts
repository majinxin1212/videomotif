export const MAX_COMPARE = 3;

export function uniqueSelection(slugs: string[]) {
  return Array.from(new Set(slugs.filter(Boolean))).slice(0, MAX_COMPARE);
}

export function toggleSelection(slugs: string[], slug: string) {
  if (slugs.includes(slug)) return slugs.filter((item) => item !== slug);
  return [...slugs, slug].slice(-MAX_COMPARE);
}

export function selectSlot(slugs: string[], index: number, slug: string) {
  const next = [...slugs];
  const duplicate = next.indexOf(slug);
  if (duplicate !== -1 && duplicate !== index) {
    next[duplicate] = next[index] ?? "";
  }
  next[index] = slug;
  return uniqueSelection(next);
}
