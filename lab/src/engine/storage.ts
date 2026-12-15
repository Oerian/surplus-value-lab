export type LabArchive = {
  achievements: string[];
  endings: string[];
  answers: Record<number, number>;
  totalRuns: number;
  guided?: boolean;
};

const STORAGE_KEY = "surplus-value-lab:archive:v1";

const emptyArchive = (): LabArchive => ({
  achievements: [],
  endings: [],
  answers: {},
  totalRuns: 0,
});

function hasStorage(): boolean {
  try {
    return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
  } catch {
    return false;
  }
}

export function loadArchive(): LabArchive {
  if (!hasStorage()) return emptyArchive();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyArchive();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return emptyArchive();
    const achievements = Array.isArray(parsed.achievements)
      ? parsed.achievements.filter((x: unknown): x is string => typeof x === "string")
      : [];
    const endings = Array.isArray(parsed.endings)
      ? parsed.endings.filter((x: unknown): x is string => typeof x === "string")
      : [];
    const answers: Record<number, number> = {};
    if (parsed.answers && typeof parsed.answers === "object") {
      for (const [k, v] of Object.entries(parsed.answers)) {
        const idx = Number(k);
        if (Number.isInteger(idx) && idx >= 0 && typeof v === "number") {
          answers[idx] = v;
        }
      }
    }
    const totalRuns =
      typeof parsed.totalRuns === "number" && Number.isFinite(parsed.totalRuns)
        ? Math.max(0, Math.floor(parsed.totalRuns))
        : 0;
    const guided = typeof parsed.guided === "boolean" ? parsed.guided : undefined;
    return { achievements, endings, answers, totalRuns, guided };
  } catch {
    return emptyArchive();
  }
}

export function saveArchive(data: LabArchive): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // 无痕模式或配额不足时静默降级
  }
}

export function mergeAchievements(current: LabArchive, ids: string[]): LabArchive {
  if (!ids.length) return current;
  const set = new Set(current.achievements);
  let changed = false;
  for (const id of ids) {
    if (!set.has(id)) {
      set.add(id);
      changed = true;
    }
  }
  if (!changed) return current;
  const next: LabArchive = { ...current, achievements: [...set] };
  saveArchive(next);
  return next;
}

export function recordEnding(current: LabArchive, title: string): LabArchive {
  const set = new Set(current.endings);
  set.add(title);
  const next: LabArchive = {
    ...current,
    endings: [...set],
    totalRuns: current.totalRuns + 1,
  };
  saveArchive(next);
  return next;
}

export function recordAnswer(
  current: LabArchive,
  lessonIndex: number,
  choice: number,
): LabArchive {
  const next: LabArchive = {
    ...current,
    answers: { ...current.answers, [lessonIndex]: choice },
  };
  saveArchive(next);
  return next;
}

export function setGuidedPreference(
  current: LabArchive,
  guided: boolean,
): LabArchive {
  const next: LabArchive = { ...current, guided };
  saveArchive(next);
  return next;
}

export function clearArchive(): LabArchive {
  const fresh = emptyArchive();
  if (hasStorage()) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }
  return fresh;
}
