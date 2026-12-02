import { EXPECTED_TOTAL_PAGES } from './integrity';

export interface KhatmaProgress {
  currentPage: number;
  totalPages: number;
  percent: number;
  pagesRemaining: number;
  dayOfPlan: number;
  totalDays: number;
  dailyTargetPage: number;
  isCompleted: boolean;
}

export function computeKhatmaProgress(
  currentPage: number,
  startDateIso: string | null,
  today: Date = new Date(),
  totalDays = 30
): KhatmaProgress {
  const clampedPage = Math.max(1, Math.min(EXPECTED_TOTAL_PAGES, Math.round(currentPage)));
  const percent = Math.round((clampedPage / EXPECTED_TOTAL_PAGES) * 100);
  const pagesRemaining = EXPECTED_TOTAL_PAGES - clampedPage;

  let dayOfPlan = 1;
  if (startDateIso) {
    const start = new Date(startDateIso);
    if (!Number.isNaN(start.getTime())) {
      const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      dayOfPlan = Math.max(1, Math.min(totalDays, diffDays + 1));
    }
  }

  const dailyTargetPage = Math.min(
    EXPECTED_TOTAL_PAGES,
    Math.ceil((dayOfPlan / totalDays) * EXPECTED_TOTAL_PAGES)
  );

  return {
    currentPage: clampedPage,
    totalPages: EXPECTED_TOTAL_PAGES,
    percent,
    pagesRemaining,
    dayOfPlan,
    totalDays,
    dailyTargetPage,
    isCompleted: clampedPage >= EXPECTED_TOTAL_PAGES,
  };
}
