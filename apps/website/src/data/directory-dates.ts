import { SOFTWARE_CATEGORIES } from "./categories";
import { COMPARISON_PAIRS } from "./seo-hubs";
import { SOFTWARE_LIST } from "./software";

// Each index reflects its own copy and the newest dated entry it lists.
function latest(copyDate: string, entries: { updatedAt?: string }[]) {
  return entries.reduce(
    (date, { updatedAt }) => updatedAt && updatedAt > date ? updatedAt : date,
    copyDate,
  );
}

export const directoryUpdatedAt = {
  methodology: "2026-12-29",
  categories: latest("2026-12-27", SOFTWARE_CATEGORIES),
  software: latest("2026-12-28", SOFTWARE_LIST),
  compare: latest("2026-12-28", COMPARISON_PAIRS),
};
