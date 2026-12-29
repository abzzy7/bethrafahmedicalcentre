import { AppointmentStatus } from '../types';

export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function formatDateDisplay(isoDate: string): string {
  if (!isoDate) return '—';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTimeDisplay(isoString: string): string {
  if (!isoString) return '—';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return d.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getInitials(name: string): string {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function getStatusLabel(status: AppointmentStatus): string {
  const map: Record<AppointmentStatus, string> = {
    PENDING: 'Pending Approval',
    CONFIRMED: 'Confirmed',
    RESCHEDULE_REQUESTED: 'Reschedule Requested',
    CANCEL_REQUESTED: 'Cancellation Requested',
    COMPLETED: 'Completed',
    REJECTED: 'Declined',
    CANCELLED: 'Cancelled',
  };
  return map[status];
}

export function getStatusColorClasses(status: AppointmentStatus): string {
  switch (status) {
    case 'CONFIRMED':
    case 'COMPLETED':
      return 'text-[#075B59]';
    case 'PENDING':
    case 'RESCHEDULE_REQUESTED':
      return 'text-[#8C6D14]';
    case 'CANCEL_REQUESTED':
    case 'CANCELLED':
    case 'REJECTED':
      return 'text-[#9F2D2D]';
    default:
      return 'text-[#4B5D59]';
  }
}

export function getStatusDotColor(status: AppointmentStatus): string {
  switch (status) {
    case 'CONFIRMED':
    case 'COMPLETED':
      return 'bg-[#075B59]';
    case 'PENDING':
    case 'RESCHEDULE_REQUESTED':
      return 'bg-[#C4A84A]';
    case 'CANCEL_REQUESTED':
    case 'CANCELLED':
    case 'REJECTED':
      return 'bg-[#B93838]';
    default:
      return 'bg-[#64748B]';
  }
}

export function sanitizeCsvCell(val: string): string {
  const safe = String(val ?? '').replace(/"/g, '""');
  return `"${safe}"`;
}
