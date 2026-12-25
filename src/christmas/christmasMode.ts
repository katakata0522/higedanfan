export const CHRISTMAS_TAP_TARGET = 5;
export const CHRISTMAS_TAP_WINDOW_MS = 2600;
export const CHRISTMAS_MODE_STORAGE_KEY = 'higedan_christmas_mode_v1';

export type IntroEntranceMode = 'instant' | 'bloom';

export interface TapSequenceState {
  readonly count: number;
  readonly lastTapAt: number;
}

export const INITIAL_TAP_SEQUENCE_STATE: TapSequenceState = {
  count: 0,
  lastTapAt: 0,
};

export interface TapAdvanceResult {
  readonly triggered: boolean;
  readonly nextState: TapSequenceState;
}

export function advanceTapSequence(
  state: TapSequenceState,
  now: number,
  windowMs: number = CHRISTMAS_TAP_WINDOW_MS,
  target: number = CHRISTMAS_TAP_TARGET,
): TapAdvanceResult {
  const withinWindow = state.count > 0 && now >= state.lastTapAt && now - state.lastTapAt <= windowMs;
  const nextCount = withinWindow ? state.count + 1 : 1;

  if (nextCount >= target) {
    return {
      triggered: true,
      nextState: INITIAL_TAP_SEQUENCE_STATE,
    };
  }

  return {
    triggered: false,
    nextState: {
      count: nextCount,
      lastTapAt: now,
    },
  };
}

export function readChristmasMode(storage?: Pick<Storage, 'getItem'> | null): boolean {
  try {
    const store = storage === undefined
      ? (typeof window !== 'undefined' ? window.sessionStorage : null)
      : storage;
    return store?.getItem(CHRISTMAS_MODE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeChristmasMode(
  enabled: boolean,
  storage?: Pick<Storage, 'setItem' | 'removeItem'> | null,
): void {
  try {
    const store = storage === undefined
      ? (typeof window !== 'undefined' ? window.sessionStorage : null)
      : storage;
    if (!store) return;
    if (enabled) {
      store.setItem(CHRISTMAS_MODE_STORAGE_KEY, '1');
    } else {
      store.removeItem(CHRISTMAS_MODE_STORAGE_KEY);
    }
  } catch {
    // ストレージが無効・制限されている環境ではメモリ上の表示だけを切り替える。
  }
}
