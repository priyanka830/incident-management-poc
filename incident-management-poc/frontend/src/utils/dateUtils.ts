import { format, subDays, subMonths, startOfMonth, endOfMonth } from 'date-fns';

export const formatDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'yyyy-MM-dd');
};

export const formatDateTime = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'yyyy-MM-dd HH:mm:ss');
};

export const getDateRange = (range: string): { startDate: string; endDate: string } => {
  const now = new Date();
  let startDate: Date;
  let endDate: Date = now;

  switch (range) {
    case '7d':
      startDate = subDays(now, 7);
      break;
    case '30d':
      startDate = subDays(now, 30);
      break;
    case '90d':
      startDate = subDays(now, 90);
      break;
    case '1y':
      startDate = subMonths(now, 12);
      break;
    case 'lastMonth':
      startDate = startOfMonth(subMonths(now, 1));
      endDate = endOfMonth(subMonths(now, 1));
      break;
    default:
      startDate = subDays(now, 30);
  }

  return {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
  };
};
