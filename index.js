/**
 * Host half of the task notifier bundle.
 *
 * These volatile fields are the single source of truth for the notification
 * preferences. DSH exposes them in the plugin's settings form and keeps the
 * browser configuration in sync after every save, without a page reload.
 */
import z from '@deepseek-ai/schemastery';

export const name = 'task-notifier';

export const Config = z.object({
  soundEnabled: z.boolean().default(true).volatile(),
  inAppEnabled: z.boolean().default(true).volatile(),
  windowsEnabled: z.boolean().default(false).volatile(),
  dismissSeconds: z.natural().min(0).max(300).default(15).volatile(),
});

/** The Client module owns status detection, sound, settings UI and rendering. */
export function apply() {}
