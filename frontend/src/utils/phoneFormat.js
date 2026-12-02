/**
 * Formats a Sri Lankan phone number into `+94 XX XXX XXXX` (max 9 local digits).
 * Automatically prepends `+94`, strips leading `0` or `94`, and blocks extra digits.
 */
export function formatSriLankaPhone(input) {
  const raw = String(input ?? '');
  if (!raw.trim()) return '';

  // Allow user to backspace the `+94 ` prefix cleanly back to empty
  if (raw === '+94' || raw === '+9' || raw === '+') {
    return '';
  }

  let digits = raw.replace(/\D/g, '');

  // Strip country code `94` if present at start
  if (digits.startsWith('94')) {
    digits = digits.slice(2);
  }
  // Strip local leading `0` (e.g. 076... -> 76...)
  if (digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  // Cap at 9 local digits (XX XXX XXXX)
  digits = digits.slice(0, 9);

  if (digits.length === 0) {
    return raw.includes('+94') ? '+94 ' : '';
  }

  const part1 = digits.slice(0, 2);
  const part2 = digits.slice(2, 5);
  const part3 = digits.slice(5, 9);

  if (digits.length <= 2) return `+94 ${part1}`;
  if (digits.length <= 5) return `+94 ${part1} ${part2}`;
  return `+94 ${part1} ${part2} ${part3}`;
}

/**
 * Ensures `+94 ` prefix appears when focusing an empty phone input.
 */
export function ensurePhonePrefix(currentValue) {
  const val = String(currentValue ?? '').trim();
  return val ? formatSriLankaPhone(val) : '+94 ';
}
