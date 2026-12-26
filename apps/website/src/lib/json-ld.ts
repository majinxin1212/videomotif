// Script contents are parsed as HTML before they are read as JSON.
export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}
