export function parseUTCtoLocal(utcString: string): Date {
  const normalized = utcString.includes('Z') || utcString.includes('+')
    ? utcString
    : utcString.replace(' ', 'T') + 'Z';
  return new Date(normalized);
}