import { cache } from "react";

// All server components in a request evaluate time-limited placements together.
export const requestTime = cache(() => Date.now());
