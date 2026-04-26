import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  eachDayOfInterval,
  eachMonthOfInterval,
  eachWeekOfInterval,
  subDays,
  addMonths,
  parseISO,
  isWithinInterval,
} from 'date-fns';

export function toDateStr(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function todayStr(): string {
  return toDateStr(new Date());
}

export function getWeekDates(date: Date = new Date()): string[] {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end }).map((d) => toDateStr(d));
}

export function getLast7Days(): string[] {
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => toDateStr(subDays(today, 6 - i)));
}

export function displayDate(dateStr: string): string {
  const todayS = todayStr();
  const yesterdayS = toDateStr(subDays(new Date(), 1));
  if (dateStr === todayS) return 'Today';
  if (dateStr === yesterdayS) return 'Yesterday';
  return format(parseISO(dateStr), 'EEE, MMM d');
}

export function getMonthlyWeekBuckets(
  year: number,
  month: number // 1-12
): { label: string; start: Date; end: Date }[] {
  const monthStart = startOfMonth(new Date(year, month - 1, 1));
  const monthEnd = endOfMonth(monthStart);

  const weekStarts = eachWeekOfInterval(
    { start: monthStart, end: monthEnd },
    { weekStartsOn: 1 }
  );

  return weekStarts.map((ws, i) => {
    const we = endOfWeek(ws, { weekStartsOn: 1 });
    return {
      label: `W${i + 1}`,
      start: ws < monthStart ? monthStart : ws,
      end: we > monthEnd ? monthEnd : we,
    };
  });
}

export function getYearMonthBuckets(
  year: number
): { label: string; start: Date; end: Date }[] {
  const yearStart = startOfYear(new Date(year, 0, 1));
  const yearEnd = endOfYear(yearStart);
  return eachMonthOfInterval({ start: yearStart, end: yearEnd }).map((ms) => ({
    label: format(ms, 'MMM'),
    start: startOfMonth(ms),
    end: endOfMonth(ms),
  }));
}

export function sumLogsInInterval(
  logs: { date: string; hours: number }[],
  start: Date,
  end: Date
): number {
  return logs
    .filter((l) => {
      const d = parseISO(l.date);
      return isWithinInterval(d, { start, end });
    })
    .reduce((acc, l) => acc + l.hours, 0);
}
