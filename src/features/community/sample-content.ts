/**
 * The built-in sample posts, comments, reports, picks, notifications (FB-0112-12) and sample
 * projects (FB-0212-05) were taken out of the app: screens show only real content. Component
 * tests still render screens with content, so `tests/setup.ts` turns the samples back on.
 * Outside tests this switch does nothing.
 */
let enabled = false;

export function enableSampleContent(on = true) {
  if (process.env.NODE_ENV === "test") enabled = on;
}

export const showsSampleContent = () => enabled;
