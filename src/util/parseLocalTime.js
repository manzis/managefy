export function parseLocalTime(dateString) {
  if (!dateString) return new Date();
  const str = typeof dateString === 'string' && dateString.endsWith('Z') 
    ? dateString.slice(0, -1) 
    : dateString;
  return new Date(str);
}
