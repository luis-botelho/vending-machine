const PT_BR = 'pt-BR';

export function parseTicketToNumber(value: string): number | null {
  const digits = value.replace(/[^\d.,]/g, '');
  if (!digits) return null;
  const normalized = digits.replace(/\./g, '').replace(',', '.');
  const amount = Number(normalized);
  return Number.isFinite(amount) ? amount : null;
}

export function formatTicket(value: number | null): string {
  if (value === null) return '';
  return new Intl.NumberFormat(PT_BR, {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export function splitLines(value: string | null | undefined): string[] {
  return (value ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function formatClock(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(PT_BR, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatMeetingDate(value: string, now = new Date()): { day: string; time: string } {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { day: '—', time: '—' };
  const time = formatClock(value);
  const sameDay = date.toDateString() === now.toDateString();
  const day = sameDay
    ? 'Hoje'
    : new Intl.DateTimeFormat(PT_BR, { day: '2-digit', month: 'short' })
        .format(date)
        .replace('.', '');
  return { day, time };
}

export function formatFullMeetingTime(value: string, now = new Date()): string {
  const { day, time } = formatMeetingDate(value, now);
  return `${day}, ${time}`;
}

export function currentWeekLabel(now = new Date()): string {
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const format = new Intl.DateTimeFormat(PT_BR, { day: '2-digit', month: 'short' });
  return `Semana: ${format.format(monday).replace('.', '')} – ${format.format(sunday).replace('.', '')}`;
}
