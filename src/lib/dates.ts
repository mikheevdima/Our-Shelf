/** Начало сегодняшнего дня в часовом поясе пользователя. */
export function startOfToday(now: number): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/**
 * Окно «Сегодня» и «Нагрузки»: просрочка + сегодня + 7 следующих дней.
 * Границы считаются от локальной полуночи, а не от текущего момента.
 */
export function todayWindow(now: number) {
  const dayStart = startOfToday(now);
  // Календарные сутки, а не +24ч: на DST-переходе день длится 23 или 25 часов.
  const todayEnd = new Date(dayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);
  const weekEnd = new Date(dayStart);
  weekEnd.setDate(weekEnd.getDate() + 8);
  return {
    now,
    dayStart,
    todayEnd: todayEnd.getTime(),
    weekEnd: weekEnd.getTime(),
  };
}

/** Дела без срока в окно не попадают. */
export function dueTime(item: { due_at: string | null }): number | null {
  return item.due_at ? Date.parse(item.due_at) : null;
}

export function formatDue(iso: string, withTime = false): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString("ru-RU");
  if (!withTime) return date;
  const time = d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  return `${date}, ${time}`;
}

export function formatMinutes(min: number): string {
  if (min <= 0) return "0 мин";
  if (min < 60) return `${min} мин`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} ч ${m} мин` : `${h} ч`;
}
