// Node 24 strips TypeScript types. Match the app's @/ alias and extensionless
// local imports for unit tests without loading Next.js or environment files.
import { registerHooks } from "node:module";

const root = new URL("../src/", import.meta.url);
registerHooks({
  resolve(specifier, context, next) {
    let url;
    if (specifier.startsWith("@/")) {
      url = new URL(specifier.slice(2), root);
    } else if (
      specifier.startsWith(".") &&
      context.parentURL?.startsWith(root.href)
    ) {
      url = new URL(specifier, context.parentURL);
    }
    if (!url?.href.startsWith(root.href)) return next(specifier, context);
    if (url.pathname.endsWith(".json")) {
      return { ...next(url.href, context), importAttributes: { type: "json" } };
    }
    if (!url.pathname.endsWith(".ts")) url.pathname += ".ts";
    return { ...next(url.href, context), format: "module-typescript" };
  },
});
