export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatReadableDate(dateStr?: string): string {
  if (!dateStr) return 'Date TBD';
  const parsed = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr?: string): string {
  if (!dateStr) return '';
  const parsed = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function slugifyNames(a: string, b: string): string {
  const clean = `${a}-${b}`
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 48);
  return clean || 'wedding-invite';
}

export function safeExternalHref(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function buildWhatsappShareUrl(invitationUrl: string, bride: string, groom: string, dateStr: string): string {
  const prettyDate = formatReadableDate(dateStr);
  const message = `You are warmly invited to the wedding celebration of ${groom} & ${bride} on ${prettyDate}.\n\nOpen your digital invitation:\n${invitationUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function getHeadingFontClass(font: string): string {
  switch (font) {
    case 'cinzel':
      return 'font-cinzel-script';
    case 'playfair':
      return 'font-playfair-script';
    case 'lora':
      return 'font-lora-script';
    case 'tamil':
      return 'font-tamil-script';
    default:
      return 'font-editorial';
  }
}

export function getBodyFontClass(font: string): string {
  switch (font) {
    case 'lora':
      return 'font-lora-script';
    case 'tamil':
      return 'font-tamil-script';
    default:
      return 'font-sans';
  }
}

export function getTimeRemaining(targetDate: string): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
} {
  const parsed = new Date(targetDate.includes('T') ? targetDate : `${targetDate}T08:00:00`);
  const diff = parsed.getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

export function downloadCsvFile(filename: string, rows: Array<Record<string, string | number>>): void {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (value: string | number): string => {
    const str = String(value ?? '');
    // Neutralize CSV formula injection in spreadsheet tools
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h] ?? '')).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}
