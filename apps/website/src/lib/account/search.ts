export function searchPattern(search: string) {
  // Quote the entire value for PostgREST, then match within each field.
  const term = search.replace(/[\\%_]/g, "\\$&").replace(/[\\"]/g, "\\$&");
  return '"%' + term + '%"';
}
