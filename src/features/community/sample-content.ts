/**
 * The built-in sample posts, comments, reports, picks and notifications were taken out of the app
 * (FB-0112-12): Community shows only what people wrote. Component tests still render screens with
 * content, so `tests/setup.ts` turns the samples back on. Outside tests this switch does nothing.
 */
let enabled = false;

export function enableSampleContent(on = true) {
  if (process.env.NODE_ENV === "test") enabled = on;
}

export const showsSampleContent = () => enabled;
