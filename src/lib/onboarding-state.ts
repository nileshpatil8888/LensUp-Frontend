/**
 * Onboarding state persistence — backed by localStorage key 'onboarding_state'.
 * Survives page refresh and tab close/reopen.
 */

export type OnboardingStep = 1 | 2 | 3;

export interface OnboardingState {
  /** Last step the user had OPEN (not necessarily completed). Used to resume. */
  currentStep: OnboardingStep;
  /** Steps the user has successfully saved data for. */
  completedSteps: OnboardingStep[];
  /** True once step 3 is done and the wizard is finished. */
  finished: boolean;
  /** True if the user clicked "Skip" and dismissed the wizard entirely. */
  skipped: boolean;
  /** Timestamp (ms) when the state was last written. */
  updatedAt: number;
}

const KEY = 'onboarding_state';

const DEFAULT: OnboardingState = {
  currentStep: 1,
  completedSteps: [],
  finished: false,
  skipped: false,
  updatedAt: 0,
};

export function loadOnboardingState(): OnboardingState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT };
    return { ...DEFAULT, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT };
  }
}

export function saveOnboardingState(patch: Partial<OnboardingState>): void {
  try {
    const current = loadOnboardingState();
    localStorage.setItem(KEY, JSON.stringify({ ...current, ...patch, updatedAt: Date.now() }));
  } catch {
    // localStorage may be blocked in private mode — fail silently
  }
}

export function clearOnboardingState(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {/* */}
}
