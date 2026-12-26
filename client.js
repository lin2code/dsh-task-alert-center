window.__ModuleLoader__.load({
  id: 'dsh-task-alert-center',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'task-notifier';
    const MAX_NOTICES = 3;
    const DEFAULT_SETTINGS = Object.freeze({
      soundEnabled: true,
      inAppEnabled: true,
      windowsEnabled: false,
      dismissSeconds: 15,
    });

    const MESSAGES = {
      en: {
        region: 'Task notifications',
        successTitle: 'Task complete',
        failedTitle: 'Task needs attention',
        open: 'Open session',
        dismiss: 'Dismiss notification',
        soundLabel: 'Completion sound',
        soundOnHint: 'Mute completion sound',
        soundOffHint: 'Turn completion sound on',
        settingsTitle: 'Task reminder settings',
        settingsDesc: 'Choose how DSH reminds you when a task finishes or fails.',
        settingsLoading: 'Loading settings…',
        settingsUnavailable: 'These settings are not available in this window.',
        soundSetting: 'Completion sound',
        soundSettingHint: 'Play a short chime when a task finishes or fails.',
        inAppSetting: 'In-app banner',
        inAppSettingHint: 'Show a banner at the top of the DSH window.',
        windowsSetting: 'Windows notifications',
        windowsSettingHint: 'Use native Windows toasts so reminders are visible outside DSH. When both banners are enabled, DSH uses the in-app banner while focused and Windows notifications while in the background.',
        dismissSetting: 'Auto-dismiss time',
        dismissSettingHint: 'Seconds before an in-app banner disappears. Set 0 to keep it until dismissed. Hovering or focusing a banner pauses the timer.',
        secondsUnit: 'seconds',
        invalidDismiss: 'Enter a whole number from 0 to 300 seconds.',
        save: 'Save changes',
        saving: 'Saving…',
        saved: 'Saved',
        saveFailed: 'Could not save. Please try again.',
        permissionLabel: 'Windows notification permission',
        permissionGranted: 'Allowed',
        permissionDenied: 'Blocked',
        permissionDefault: 'Not requested yet',
        permissionUnsupported: 'Not supported here',
        permissionAllow: 'Allow notifications',
        permissionRequesting: 'Requesting…',
        permissionDeniedHint: 'Allow notifications for DeepSeek Harness in Windows settings, then restart DSH.',
        testReminder: 'Send test reminder',
        testReminderHint: 'Tests the saved settings. Click once if the browser asks for notification permission.',
        previewTitle: 'Test reminder',
        previewSession: 'This is how task reminders will look.',
        summarySound: 'Sound',
        summaryInApp: 'In-app banner',
        summaryWindows: 'Windows notifications',
        summaryDismiss: 'Auto-dismiss',
        summaryOn: 'On',
        summaryOff: 'Off',
        summaryDismissValue: 'seconds',
        summaryNever: 'Never',
      },
      zh: {
        region: '任务完成提示',
        successTitle: '任务已完成',
        failedTitle: '任务遇到错误',
        open: '查看会话',
        dismiss: '关闭提示',
        soundLabel: '提示音',
        soundOnHint: '关闭提示音',
        soundOffHint: '开启提示音',
        settingsTitle: '任务提醒设置',
        settingsDesc: '选择任务完成或失败时，DSH 如何提醒你。',
        settingsLoading: '正在加载设置…',
        settingsUnavailable: '当前窗口无法使用这些设置。',
        soundSetting: '提示音',
        soundSettingHint: '任务完成或失败时，播放一段简短提示音。',
        inAppSetting: '应用内弹窗',
        inAppSettingHint: '在 DSH 窗口顶部显示任务结果横幅。',
        windowsSetting: 'Windows 通知',
        windowsSettingHint: '使用 Windows 原生通知，切到其他窗口或最小化后也能收到提醒。同时开启两者时，DSH 在前台显示应用内弹窗，在后台发送 Windows 通知，不会重复提醒。',
        dismissSetting: '自动消失时间',
        dismissSettingHint: '应用内弹窗多少秒后消失。填写 0 表示不自动消失；鼠标悬停或键盘聚焦时暂停计时。',
        secondsUnit: '秒',
        invalidDismiss: '请输入 0 到 300 之间的整数秒数。',
        save: '保存更改',
        saving: '正在保存…',
        saved: '已保存',
        saveFailed: '保存失败，请重试。',
        permissionLabel: 'Windows 通知权限',
        permissionGranted: '已允许',
        permissionDenied: '已阻止',
        permissionDefault: '尚未请求',
        permissionUnsupported: '当前环境不支持',
        permissionAllow: '允许发送通知',
        permissionRequesting: '正在请求…',
        permissionDeniedHint: '请在 Windows 通知设置中允许 DeepSeek Harness 发送通知，然后重启 DSH。',
        testReminder: '发送测试提醒',
        testReminderHint: '使用已保存的设置测试。若浏览器弹出通知权限请求，请点击允许。',
        previewTitle: '测试提醒',
        previewSession: '这就是任务提醒显示的效果。',
        summarySound: '提示音',
        summaryInApp: '应用内弹窗',
        summaryWindows: 'Windows 通知',
        summaryDismiss: '自动消失',
        summaryOn: '开',
        summaryOff: '关',
        summaryDismissValue: '秒',
        summaryNever: '不自动消失',
      },
    };

    const CSS = `
.dtn-overlay {
  position: fixed;
  top: max(16px, env(safe-area-inset-top, 0px));
  left: 50%;
  z-index: 50;
  width: min(720px, calc(100vw - 24px));
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
}
.dtn-overlay, .dtn-overlay * { box-sizing: border-box; }
.dtn-banner {
  --dtn-accent: var(--dsw-alias-state-success-primary);
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 12px 12px 16px;
  pointer-events: auto;
  border: 1px solid color-mix(in srgb, var(--dtn-accent) 28%, var(--dsw-alias-border-l1));
  border-radius: 16px;
  background: linear-gradient(135deg, var(--dsw-alias-bg-overlay) 0%, color-mix(in srgb, var(--dsw-alias-bg-overlay) 92%, var(--dsw-alias-brand-primary)) 100%);
  box-shadow: 0 12px 32px color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent), 0 2px 6px color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  animation: dtn-enter 240ms cubic-bezier(.2, .8, .2, 1) both;
}
.dtn-banner--failed { --dtn-accent: var(--dsw-alias-state-error-primary); }
.dtn-icon {
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  color: var(--dtn-accent);
  background: color-mix(in srgb, var(--dtn-accent) 15%, transparent);
}
.dtn-icon svg { animation: dtn-icon-pop 420ms ease-out both; }
.dtn-copy { flex: 1 1 220px; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dtn-title { font-size: 13px; line-height: 1.4; font-weight: 650; letter-spacing: .01em; }
.dtn-session { overflow: hidden; color: color-mix(in srgb, var(--dsw-alias-label-primary) 92%, var(--dsw-alias-label-secondary)); font-size: 12px; line-height: 1.45; text-overflow: ellipsis; white-space: nowrap; }
.dtn-actions { flex: 0 0 auto; display: flex; align-items: center; gap: 6px; margin-left: auto; }
.dtn-open, .dtn-icon-button { appearance: none; font: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.dtn-open {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 32px;
  padding: 0 8px 0 12px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, transparent);
  border-radius: 9px;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  transition: background-color 140ms ease, border-color 140ms ease, transform 140ms ease;
}
.dtn-open:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, transparent); }
.dtn-open:active { transform: translateY(1px); }
.dtn-icon-button {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 9px;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  transition: background-color 140ms ease, color 140ms ease;
}
.dtn-icon-button:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.dtn-icon-button[aria-pressed="true"] { color: var(--dsw-alias-label-primary); }
.dtn-open:focus-visible, .dtn-icon-button:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dtn-settings {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 720px;
  padding: 18px;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 16px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 88%, transparent);
}
.dtn-settings, .dtn-settings * { box-sizing: border-box; }
.dtn-settings-title { margin: 0; font-size: 15px; line-height: 1.5; font-weight: 650; letter-spacing: .01em; }
.dtn-settings-desc { margin: 4px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.55; }
.dtn-settings-message { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; }
.dtn-setting-list { display: flex; flex-direction: column; }
.dtn-setting-list .dtn-setting-row:first-child { padding-top: 4px; border-top: 0; }
.dtn-setting-list .dtn-setting-row:last-child { padding-bottom: 4px; }
.dtn-setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 20px;
  padding: 13px 0;
  border-top: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 75%, transparent);
}
.dtn-setting-copy { flex: 1 1 230px; min-width: 0; }
.dtn-setting-label { display: block; margin: 0; color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 1.5; font-weight: 600; }
.dtn-setting-hint { display: block; margin: 3px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.55; }
.dtn-switch {
  appearance: none;
  flex: 0 0 auto;
  position: relative;
  width: 40px;
  height: 24px;
  padding: 0;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 80%, var(--dsw-alias-label-secondary));
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  cursor: pointer;
  transition: background-color 150ms ease, border-color 150ms ease;
}
.dtn-switch-thumb {
  position: absolute;
  top: 50%;
  left: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--dsw-alias-label-secondary);
  transform: translateY(-50%);
  transition: left 150ms ease, background-color 150ms ease;
  box-shadow: 0 1px 3px color-mix(in srgb, #000 22%, transparent);
}
.dtn-switch[aria-checked="true"] { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-brand-primary); }
.dtn-switch[aria-checked="true"] .dtn-switch-thumb { left: 19px; background: var(--dsw-alias-bg-layer-1); }
.dtn-switch:disabled { opacity: .55; cursor: not-allowed; }
.dtn-duration-wrap { display: flex; flex: 0 0 auto; align-items: center; gap: 7px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.dtn-duration-input {
  appearance: textfield;
  -moz-appearance: textfield;
  width: 78px;
  height: 34px;
  padding: 0 9px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 80%, var(--dsw-alias-label-secondary));
  border-radius: 9px;
  outline: none;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-2);
  font: inherit;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  text-align: right;
}
.dtn-duration-input::-webkit-inner-spin-button, .dtn-duration-input::-webkit-outer-spin-button { appearance: none; margin: 0; }
.dtn-duration-input:disabled { opacity: .55; cursor: not-allowed; }
.dtn-duration-input[aria-invalid="true"] { border-color: var(--dsw-alias-state-error-primary); }
.dtn-switch:focus-visible, .dtn-duration-input:focus-visible, .dtn-button:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dtn-settings-error { margin: 0; color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 1.5; }
.dtn-settings-status { margin: 0; color: var(--dsw-alias-state-success-primary); font-size: 12px; line-height: 1.5; }
.dtn-button {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 34px;
  padding: 0 13px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease, opacity 140ms ease;
}
.dtn-button:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.dtn-button:disabled { opacity: .5; cursor: not-allowed; }
.dtn-button--primary {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 32%, transparent);
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
}
.dtn-button--primary:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent); }
.dtn-settings-footer { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.dtn-permission {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  padding: 10px 12px;
  border-radius: 11px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 70%, transparent);
  font-size: 12px;
  line-height: 1.5;
}
.dtn-permission-copy { display: flex; flex-wrap: wrap; align-items: baseline; gap: 3px 8px; }
.dtn-permission-label { color: var(--dsw-alias-label-primary); font-weight: 600; }
.dtn-permission-state { color: var(--dsw-alias-label-secondary); }
.dtn-permission-hint { flex-basis: 100%; margin: 0; color: var(--dsw-alias-label-secondary); }
.dtn-settings-summary { color: inherit; font-size: inherit; line-height: inherit; }
@keyframes dtn-enter {
  from { opacity: 0; transform: translateY(-10px) scale(.985); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes dtn-icon-pop {
  0% { transform: scale(.8) rotate(-10deg); }
  65% { transform: scale(1.05) rotate(3deg); }
  100% { transform: none; }
}
@media (max-width: 560px) {
  .dtn-overlay { top: max(10px, env(safe-area-inset-top, 0px)); width: calc(100vw - 16px); gap: 8px; }
  .dtn-banner { align-items: flex-start; gap: 8px; padding: 10px 10px 10px 12px; border-radius: 14px; }
  .dtn-icon { width: 36px; height: 36px; border-radius: 11px; }
  .dtn-copy { padding-top: 1px; }
  .dtn-actions { width: 100%; justify-content: flex-end; padding-top: 8px; border-top: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 72%, transparent); }
}
@media (prefers-reduced-motion: reduce) {
  .dtn-banner, .dtn-icon svg { animation: none; }
  .dtn-open, .dtn-icon-button, .dtn-switch, .dtn-switch-thumb, .dtn-button { transition: none; }
}
`;

    const styles = {
      insert(css) {
        const style = document.createElement('style');
        style.dataset.dshTaskNotifier = '';
        style.textContent = css;
        document.head.appendChild(style);
        return () => style.remove();
      },
    };

    function clampDismissSeconds(value) {
      const number = Number(value);
      if (!Number.isFinite(number)) return DEFAULT_SETTINGS.dismissSeconds;
      return Math.max(0, Math.min(300, Math.round(number)));
    }

    function normalizePreferences(value) {
      const source = value && typeof value === 'object' ? value : {};
      return {
        soundEnabled: source.soundEnabled === undefined ? DEFAULT_SETTINGS.soundEnabled : source.soundEnabled !== false,
        inAppEnabled: source.inAppEnabled === undefined ? DEFAULT_SETTINGS.inAppEnabled : source.inAppEnabled !== false,
        windowsEnabled: source.windowsEnabled === true,
        dismissSeconds: clampDismissSeconds(source.dismissSeconds === undefined ? DEFAULT_SETTINGS.dismissSeconds : source.dismissSeconds),
      };
    }

    function sameSettings(left, right) {
      return left.soundEnabled === right.soundEnabled
        && left.inAppEnabled === right.inAppEnabled
        && left.windowsEnabled === right.windowsEnabled
        && left.dismissSeconds === right.dismissSeconds;
    }

    function readClientConfig(config) {
      const valueOf = (field, fallback) => {
        try {
          const reference = config && config[field];
          if (!reference || typeof reference.get !== 'function') return fallback;
          const value = reference.get();
          return value === undefined || value === null ? fallback : value;
        } catch {
          return fallback;
        }
      };
      return normalizePreferences({
        soundEnabled: valueOf('soundEnabled', DEFAULT_SETTINGS.soundEnabled),
        inAppEnabled: valueOf('inAppEnabled', DEFAULT_SETTINGS.inAppEnabled),
        windowsEnabled: valueOf('windowsEnabled', DEFAULT_SETTINGS.windowsEnabled),
        dismissSeconds: valueOf('dismissSeconds', DEFAULT_SETTINGS.dismissSeconds),
      });
    }

    // A tiny external store kept in sync by the Host's volatile Config refs.
    // The overlay and the plugin settings page therefore always see one truth.
    function createSettingsStore(config) {
      let snapshot = readClientConfig(config);
      const listeners = new Set();
      const disposers = [];
      const refresh = () => {
        const next = readClientConfig(config);
        if (sameSettings(snapshot, next)) return;
        snapshot = next;
        for (const listener of [...listeners]) listener();
      };
      if (config && typeof config === 'object') {
        for (const field of Object.keys(DEFAULT_SETTINGS)) {
          const reference = config[field];
          if (!reference || typeof reference.subscribe !== 'function') continue;
          try {
            disposers.push(reference.subscribe(refresh));
          } catch {
            // A missing field falls back to its default without hiding the other settings.
          }
        }
      }
      return {
        getSnapshot: () => snapshot,
        subscribe(listener) {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
        dispose() {
          listeners.clear();
          for (const dispose of disposers) {
            try {
              dispose();
            } catch {
              // The Host may already have torn down this activation's refs.
            }
          }
          disposers.length = 0;
        },
      };
    }

    function useSettingsStore(store) {
      return React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
    }

    function useConfigForm(form) {
      return React.useSyncExternalStore(
        React.useCallback(listener => form.subscribe(listener), [form]),
        React.useCallback(() => form.getSnapshot(), [form]),
        React.useCallback(() => form.getSnapshot(), [form]),
      );
    }

    function getNotificationPermission() {
      try {
        const Api = window.Notification;
        if (typeof Api !== 'function') return 'unsupported';
        return Api.permission === 'granted' || Api.permission === 'denied' ? Api.permission : 'default';
      } catch {
        return 'unsupported';
      }
    }

    function requestNotificationPermission() {
      try {
        const Api = window.Notification;
        if (typeof Api !== 'function') return Promise.resolve('unsupported');
        if (Api.permission === 'granted' || Api.permission === 'denied') return Promise.resolve(Api.permission);
        return Promise.resolve(Api.requestPermission()).then(
          result => (result === 'granted' || result === 'denied' ? result : getNotificationPermission()),
          () => getNotificationPermission(),
        );
      } catch {
        return Promise.resolve(getNotificationPermission());
      }
    }

    function showNativeNotification(notice, t, onOpen) {
      if (getNotificationPermission() !== 'granted') return false;
      try {
        const Api = window.Notification;
        const notification = new Api(t(notice.preview ? 'previewTitle' : notice.failed ? 'failedTitle' : 'successTitle'), {
          body: notice.preview ? t('previewSession') : notice.title,
          silent: true,
          tag: `dsh-task-notifier-${notice.key}`,
        });
        notification.onclick = () => {
          try {
            window.focus();
          } catch {
            // Focusing is a convenience; opening the session is the important part.
          }
          if (!notice.preview) onOpen(notice);
          try {
            notification.close();
          } catch {
            // The OS may already have dismissed the toast.
          }
        };
        notification.onerror = event => {
          console.warn('[task-notifier] Windows could not display the notification:', event);
        };
        return true;
      } catch (error) {
        console.warn('[task-notifier] Could not create a Windows notification:', error);
        return false;
      }
    }

    function createChime() {
      let audioContext = null;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const successNotes = [
        { frequency: 659.25, at: 0, length: 0.24, volume: 0.13 },
        { frequency: 783.99, at: 0.11, length: 0.28, volume: 0.13 },
        { frequency: 1046.5, at: 0.22, length: 0.58, volume: 0.11 },
      ];
      const attentionNotes = [
        { frequency: 493.88, at: 0, length: 0.24, volume: 0.12 },
        { frequency: 392, at: 0.17, length: 0.5, volume: 0.11 },
      ];

      function context() {
        if (!AudioContextClass) return null;
        try {
          if (!audioContext || audioContext.state === 'closed') audioContext = new AudioContextClass();
          return audioContext;
        } catch {
          return null;
        }
      }

      function prime() {
        const audio = context();
        if (!audio || audio.state !== 'suspended') return;
        try {
          const resumed = audio.resume();
          if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
        } catch {
          // Autoplay policy may defer resumption until a later gesture.
        }
      }

      function play(failed) {
        const audio = context();
        if (!audio) return;
        const start = () => {
          if (audio.state === 'closed') return;
          try {
            const base = audio.currentTime + 0.03;
            for (const note of (failed ? attentionNotes : successNotes)) {
              const oscillator = audio.createOscillator();
              const gain = audio.createGain();
              const begins = base + note.at;
              const ends = begins + note.length;
              oscillator.type = 'sine';
              oscillator.frequency.setValueAtTime(note.frequency, begins);
              gain.gain.setValueAtTime(0.0001, begins);
              gain.gain.exponentialRampToValueAtTime(note.volume, begins + 0.018);
              gain.gain.exponentialRampToValueAtTime(0.0001, ends);
              oscillator.connect(gain);
              gain.connect(audio.destination);
              oscillator.start(begins);
              oscillator.stop(ends + 0.02);
            }
          } catch {
            // Audio is best-effort; the visual notification is independent.
          }
        };
        if (audio.state === 'suspended') {
          try {
            const resumed = audio.resume();
            if (resumed && typeof resumed.then === 'function') resumed.then(start).catch(() => {});
            else start();
          } catch {
            // Keep the banner available when Web Audio is blocked.
          }
        } else {
          start();
        }
      }

      function dispose() {
        if (!audioContext) return;
        const audio = audioContext;
        audioContext = null;
        try {
          const closing = audio.close();
          if (closing && typeof closing.catch === 'function') closing.catch(() => {});
        } catch {
          // Already closed by the browser.
        }
      }

      return { prime, play, dispose };
    }

    function Icon({ size = 18, strokeWidth = 1.9, children }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, focusable: 'false',
      }, children);
    }

    function BellIcon() {
      return h(Icon, { size: 22 },
        h('path', { d: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9' }),
        h('path', { d: 'M14.3 21a2.4 2.4 0 0 1-4.6 0' }),
      );
    }

    function SoundOnIcon() {
      return h(Icon, null,
        h('path', { d: 'M11 5 6 9H3v6h3l5 4z' }),
        h('path', { d: 'M15.5 8.5a5 5 0 0 1 0 7' }),
        h('path', { d: 'M18.5 5.5a9 9 0 0 1 0 13' }),
      );
    }

    function SoundOffIcon() {
      return h(Icon, null,
        h('path', { d: 'M11 5 6 9H3v6h3l5 4z' }),
        h('path', { d: 'm16 9 5 6' }),
        h('path', { d: 'm21 9-5 6' }),
      );
    }

    function XIcon() {
      return h(Icon, null,
        h('path', { d: 'M6 6l12 12' }),
        h('path', { d: 'M18 6 6 18' }),
      );
    }

    function ChevronRightIcon() {
      return h(Icon, { size: 16, strokeWidth: 2.2 }, h('path', { d: 'm9 6 6 6-6 6' }));
    }

    function useLocaleRevision(locale) {
      const [, setRevision] = React.useState(0);
      React.useEffect(() => locale.subscribe(() => setRevision(value => value + 1)), [locale]);
    }

    function NoticeBanner({ notice, liveTitle, soundOn, onToggleSound, onOpen, onDismiss, t }) {
      const [paused, setPaused] = React.useState(false);
      React.useEffect(() => {
        if (paused || !notice.dismissMs) return undefined;
        const timer = window.setTimeout(() => onDismiss(notice.key), notice.dismissMs);
        return () => window.clearTimeout(timer);
      }, [paused, onDismiss, notice.key, notice.dismissMs]);

      const handleBlur = event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      };

      return h('div', {
        className: `dtn-banner${notice.failed ? ' dtn-banner--failed' : ''}`,
        role: notice.failed ? 'alert' : 'status',
        'aria-atomic': 'true',
        onMouseEnter: () => setPaused(true),
        onMouseLeave: () => setPaused(false),
        onFocusCapture: () => setPaused(true),
        onBlurCapture: handleBlur,
      },
      h('div', { className: 'dtn-icon', 'aria-hidden': 'true' }, h(BellIcon)),
      h('div', { className: 'dtn-copy' },
        h('div', { className: 'dtn-title' }, t(notice.preview ? 'previewTitle' : notice.failed ? 'failedTitle' : 'successTitle')),
        h('div', { className: 'dtn-session', title: liveTitle }, liveTitle),
      ),
      h('div', { className: 'dtn-actions' },
        notice.preview ? null : h('button', { type: 'button', className: 'dtn-open', onClick: onOpen },
          t('open'),
          h(ChevronRightIcon),
        ),
        h('button', {
          type: 'button',
          className: 'dtn-icon-button',
          'aria-label': t('soundLabel'),
          'aria-pressed': soundOn,
          'data-sound-enabled': soundOn ? 'true' : 'false',
          title: soundOn ? t('soundOnHint') : t('soundOffHint'),
          onClick: onToggleSound,
        }, h(soundOn ? SoundOnIcon : SoundOffIcon)),
        h('button', {
          type: 'button',
          className: 'dtn-icon-button',
          'aria-label': t('dismiss'),
          title: t('dismiss'),
          onClick: () => onDismiss(notice.key),
        }, h(XIcon)),
      ));
    }

    function ToggleSetting({ label, hint, checked, disabled, onChange }) {
      return h('div', { className: 'dtn-setting-row' },
        h('div', { className: 'dtn-setting-copy' },
          h('div', { className: 'dtn-setting-label' }, label),
          h('div', { className: 'dtn-setting-hint' }, hint),
        ),
        h('button', {
          type: 'button',
          role: 'switch',
          className: 'dtn-switch',
          'aria-checked': checked,
          'aria-label': label,
          disabled,
          onClick: () => onChange(!checked),
        }, h('span', { className: 'dtn-switch-thumb', 'aria-hidden': 'true' })),
      );
    }

    function SettingsPanel({ view = 'page', form, t, locale, preview }) {
      useLocaleRevision(locale);
      const snapshot = useConfigForm(form);
      const saved = normalizePreferences(snapshot && snapshot.value);
      const savedKey = JSON.stringify(saved);
      const [draft, setDraft] = React.useState(saved);
      const [dismissText, setDismissText] = React.useState(() => String(saved.dismissSeconds));
      const [saving, setSaving] = React.useState(false);
      const [requesting, setRequesting] = React.useState(false);
      const [permission, setPermission] = React.useState(getNotificationPermission);
      const [message, setMessage] = React.useState(null);

      React.useEffect(() => {
        const next = normalizePreferences(snapshot.value);
        setDraft(next);
        setDismissText(String(next.dismissSeconds));
      }, [savedKey]);

      React.useEffect(() => {
        if (message !== 'saved') return undefined;
        const timer = window.setTimeout(() => setMessage(null), 3200);
        return () => window.clearTimeout(timer);
      }, [message]);

      if (view === 'summary') {
        const onOff = enabled => t(enabled ? 'summaryOn' : 'summaryOff');
        const dismiss = saved.dismissSeconds === 0
          ? t('summaryNever')
          : `${saved.dismissSeconds} ${t('summaryDismissValue')}`;
        return h('span', { className: 'dtn-settings-summary' },
          `${t('summarySound')}: ${onOff(saved.soundEnabled)} · `
          + `${t('summaryInApp')}: ${onOff(saved.inAppEnabled)} · `
          + `${t('summaryWindows')}: ${onOff(saved.windowsEnabled)} · `
          + `${t('summaryDismiss')}: ${dismiss}`,
        );
      }

      const heading = h('div', { className: 'dtn-settings-heading' },
        h('h4', { className: 'dtn-settings-title' }, t('settingsTitle')),
        h('p', { className: 'dtn-settings-desc' }, t('settingsDesc')),
      );
      const ready = snapshot && snapshot.status === 'ready' && snapshot.writable === true;
      if (!ready) {
        return h('div', { className: 'dtn-settings' }, heading,
          h('p', { className: 'dtn-settings-message' },
            t(snapshot && snapshot.status === 'loading' ? 'settingsLoading' : 'settingsUnavailable')),
        );
      }

      const trimmed = dismissText.trim();
      const dismissNumber = /^\d+$/.test(trimmed) ? Number(trimmed) : NaN;
      const dismissValid = Number.isInteger(dismissNumber) && dismissNumber >= 0 && dismissNumber <= 300;
      const candidate = { ...draft, dismissSeconds: dismissValid ? dismissNumber : saved.dismissSeconds };
      const dirty = dismissValid && !sameSettings(candidate, saved);
      const busy = saving || requesting;
      const disabled = busy || !ready;
      const updateDraft = (field, value) => {
        setDraft(previous => ({ ...previous, [field]: value }));
        setMessage(null);
      };
      const permissionKey = {
        granted: 'permissionGranted',
        denied: 'permissionDenied',
        default: 'permissionDefault',
        unsupported: 'permissionUnsupported',
      }[permission] || 'permissionUnsupported';

      const allowNotifications = async () => {
        if (busy) return;
        setRequesting(true);
        try {
          setPermission(await requestNotificationPermission());
        } finally {
          setRequesting(false);
        }
      };

      const sendTest = async () => {
        if (busy) return;
        let current = getNotificationPermission();
        setPermission(current);
        if (saved.windowsEnabled && current === 'default') {
          setRequesting(true);
          try {
            current = await requestNotificationPermission();
            setPermission(current);
          } finally {
            setRequesting(false);
          }
        }
        preview();
      };

      const save = async () => {
        if (busy || !dirty || !dismissValid) return;
        setSaving(true);
        setMessage(null);
        try {
          if (draft.windowsEnabled && getNotificationPermission() === 'default') {
            setRequesting(true);
            try {
              setPermission(await requestNotificationPermission());
            } finally {
              setRequesting(false);
            }
          }
          const accepted = await form.mutate([
            { op: 'set', path: ['soundEnabled'], value: candidate.soundEnabled },
            { op: 'set', path: ['inAppEnabled'], value: candidate.inAppEnabled },
            { op: 'set', path: ['windowsEnabled'], value: candidate.windowsEnabled },
            { op: 'set', path: ['dismissSeconds'], value: candidate.dismissSeconds },
          ]);
          if (!accepted) {
            setMessage('failed');
            return;
          }
          setDraft(candidate);
          setDismissText(String(candidate.dismissSeconds));
          setMessage('saved');
        } catch (error) {
          console.error('[task-notifier] could not save settings:', error);
          setMessage('failed');
        } finally {
          setSaving(false);
          setPermission(getNotificationPermission());
        }
      };

      return h('div', { className: 'dtn-settings', 'data-dtn-settings': '' },
        heading,
        h('div', { className: 'dtn-setting-list' },
          h(ToggleSetting, {
            label: t('soundSetting'), hint: t('soundSettingHint'),
            checked: draft.soundEnabled, disabled, onChange: value => updateDraft('soundEnabled', value),
          }),
          h(ToggleSetting, {
            label: t('inAppSetting'), hint: t('inAppSettingHint'),
            checked: draft.inAppEnabled, disabled, onChange: value => updateDraft('inAppEnabled', value),
          }),
          h(ToggleSetting, {
            label: t('windowsSetting'), hint: t('windowsSettingHint'),
            checked: draft.windowsEnabled, disabled, onChange: value => updateDraft('windowsEnabled', value),
          }),
          h('div', { className: 'dtn-setting-row' },
            h('label', { className: 'dtn-setting-copy', htmlFor: 'dtn-dismiss-seconds' },
              h('span', { className: 'dtn-setting-label' }, t('dismissSetting')),
              h('span', { className: 'dtn-setting-hint' }, t('dismissSettingHint')),
            ),
            h('div', { className: 'dtn-duration-wrap' },
              h('input', {
                id: 'dtn-dismiss-seconds',
                className: 'dtn-duration-input',
                type: 'number',
                inputMode: 'numeric',
                min: 0,
                max: 300,
                step: 1,
                value: dismissText,
                disabled,
                'aria-invalid': !dismissValid,
                'aria-describedby': 'dtn-dismiss-unit',
                onChange: event => {
                  setDismissText(event.target.value);
                  setMessage(null);
                },
              }),
              h('span', { id: 'dtn-dismiss-unit' }, t('secondsUnit')),
            ),
          ),
        ),
        h('div', { className: 'dtn-permission' },
          h('div', { className: 'dtn-permission-copy' },
            h('span', { className: 'dtn-permission-label' }, t('permissionLabel')),
            h('span', {
              className: 'dtn-permission-state',
              'data-notification-permission': permission,
            }, t(permissionKey)),
          ),
          permission === 'default' ? h('button', {
            type: 'button', className: 'dtn-button dtn-button--secondary',
            disabled, onClick: allowNotifications,
          }, requesting ? t('permissionRequesting') : t('permissionAllow')) : null,
          permission === 'denied' ? h('span', { className: 'dtn-permission-hint' }, t('permissionDeniedHint')) : null,
        ),
        !dismissValid ? h('p', { className: 'dtn-settings-error', role: 'alert' }, t('invalidDismiss')) : null,
        message === 'failed' ? h('p', { className: 'dtn-settings-error', role: 'alert' }, t('saveFailed')) : null,
        message === 'saved' ? h('p', { className: 'dtn-settings-status', role: 'status' }, t('saved')) : null,
        h('div', { className: 'dtn-settings-footer' },
          h('button', {
            type: 'button', className: 'dtn-button dtn-button--secondary',
            disabled: busy, onClick: sendTest,
          }, t('testReminder')),
          h('button', {
            type: 'button', className: 'dtn-button dtn-button--primary',
            disabled: disabled || !dismissValid || !dirty, onClick: save,
          }, saving ? t('saving') : t('save')),
        ),
      );
    }

    function TaskNotifier({
      t, audio, locale, openSession, useSessionStatus, useSessions,
      settingsStore, configForm, subscribePreview,
    }) {
      useLocaleRevision(locale);
      const statuses = useSessionStatus(snapshot => snapshot);
      const sessions = useSessions(snapshot => snapshot);
      const settings = useSettingsStore(settingsStore);
      const settingsRef = React.useRef(settings);
      settingsRef.current = settings;
      const [notices, setNotices] = React.useState([]);
      const previousRunningRef = React.useRef(null);
      const serialRef = React.useRef(0);
      const sessionsRef = React.useRef(sessions);
      sessionsRef.current = sessions;

      React.useEffect(() => {
        if (settings.inAppEnabled) return;
        setNotices([]);
      }, [settings.inAppEnabled]);

      React.useEffect(() => {
        const primeOnGesture = () => {
          if (settingsRef.current.soundEnabled) audio.prime();
        };
        window.addEventListener('pointerdown', primeOnGesture, true);
        window.addEventListener('keydown', primeOnGesture, true);
        return () => {
          window.removeEventListener('pointerdown', primeOnGesture, true);
          window.removeEventListener('keydown', primeOnGesture, true);
        };
      }, [audio]);

      React.useEffect(() => () => audio.dispose(), [audio]);

      const dismissNotice = React.useCallback(key => {
        setNotices(existing => existing.filter(notice => notice.key !== key));
      }, []);

      const openNotice = notice => {
        try {
          openSession(notice.sessionId);
          dismissNotice(notice.key);
        } catch (error) {
          console.error('[task-notifier] could not open session:', error);
        }
      };
      const openNoticeRef = React.useRef(openNotice);
      openNoticeRef.current = openNotice;
      const presentRef = React.useRef(null);

      const present = incoming => {
        const current = settingsRef.current;
        const focused = typeof document.hasFocus === 'function' && document.hasFocus();
        if (incoming.some(item => item.preview)) {
          setNotices(existing => existing.filter(item => !item.preview));
        }
        const showInApp = notice => {
          setNotices(existing => {
            const kept = notice.preview ? existing.filter(item => !item.preview) : existing;
            return [...kept, notice].slice(-MAX_NOTICES);
          });
        };
        for (const item of incoming) {
          const raw = { ...item, dismissMs: Math.max(0, current.dismissSeconds) * 1000 };
          const wantsNative = current.windowsEnabled && (!current.inAppEnabled || !focused);
          if (wantsNative) {
            const permission = getNotificationPermission();
            if (permission === 'granted') {
              if (!showNativeNotification(raw, t, openNoticeRef.current) && current.inAppEnabled) showInApp(raw);
            } else if (permission === 'default') {
              void requestNotificationPermission().then(result => {
                if (result === 'granted') {
                  if (!showNativeNotification(raw, t, openNoticeRef.current) && current.inAppEnabled) showInApp(raw);
                } else if (current.inAppEnabled) {
                  showInApp(raw);
                }
              });
            } else if (current.inAppEnabled) {
              showInApp(raw);
            }
          } else if (current.inAppEnabled) {
            showInApp(raw);
          }
        }
        if (current.soundEnabled) audio.play(incoming.some(notice => notice.failed));
      };
      presentRef.current = present;

      React.useEffect(() => subscribePreview(() => {
        const current = settingsRef.current;
        presentRef.current([{
          key: `preview-${Date.now()}-${++serialRef.current}`,
          sessionId: null,
          title: '',
          failed: false,
          preview: true,
        }]);
        if (current.soundEnabled) audio.prime();
      }), [audio, subscribePreview]);

      React.useEffect(() => {
        const currentRunning = new Map();
        for (const [sessionId, status] of statuses) {
          if (status && (status.running === true || status.running === false)) {
            currentRunning.set(sessionId, status.running);
          }
        }
        const previousRunning = previousRunningRef.current;
        previousRunningRef.current = currentRunning;
        if (previousRunning === null) return;

        const finished = [];
        for (const [sessionId, wasRunning] of previousRunning) {
          if (wasRunning === true && currentRunning.get(sessionId) === false) finished.push(sessionId);
        }
        if (finished.length === 0) return;

        const finishedAt = Date.now();
        const additions = finished.map(sessionId => ({
          key: `${finishedAt}-${++serialRef.current}`,
          sessionId,
          title: sessionsRef.current.byId[sessionId]?.displayTitle || sessionId,
          failed: statuses.get(sessionId)?.completionFailed === true,
        }));
        presentRef.current(additions);
      }, [statuses, audio]);

      const toggleSound = () => {
        const next = !settingsRef.current.soundEnabled;
        if (next) audio.prime();
        void configForm.set('soundEnabled', next).catch(error => {
          console.error('[task-notifier] could not update sound setting:', error);
        });
      };

      return h('section', {
        className: 'dtn-overlay',
        role: 'region',
        'aria-label': t('region'),
        'data-dsh-task-notifier': '',
      }, notices.map(notice => {
        const liveTitle = notice.preview
          ? t('previewSession')
          : (sessions.byId[notice.sessionId]?.displayTitle || notice.title);
        return h(NoticeBanner, {
          key: notice.key,
          notice,
          liveTitle,
          soundOn: settings.soundEnabled,
          onToggleSound: toggleSound,
          onOpen: () => openNotice(notice),
          onDismiss: dismissNotice,
          t,
        });
      }));
    }

    return {
      inject: ['slots', 'locale', 'uiWorkspace', 'configForms'],
      apply(ctx, config) {
        const t = ctx.locale.bind(NS);
        const audio = createChime();
        const openSession = sessionId => ctx.uiWorkspace.openSession(sessionId);
        const settingsStore = createSettingsStore(config);
        const configForm = ctx.configForms.get('task-notifier');
        const previewListeners = new Set();
        const subscribePreview = listener => {
          previewListeners.add(listener);
          return () => previewListeners.delete(listener);
        };
        const preview = () => {
          for (const listener of [...previewListeners]) {
            try {
              listener();
            } catch (error) {
              console.error('[task-notifier] could not show preview:', error);
            }
          }
        };

        ctx.effect(() => {
          const disposeEn = ctx.locale.register(NS, 'en', MESSAGES.en);
          const disposeZh = ctx.locale.register(NS, 'zh', MESSAGES.zh);
          return () => {
            disposeZh();
            disposeEn();
          };
        }, 'task-notifier: locale dictionaries');
        ctx.effect(() => styles.insert(CSS), 'task-notifier: styles');
        ctx.effect(() => () => {
          previewListeners.clear();
          settingsStore.dispose();
        }, 'task-notifier: settings lifetime');

        const Notifier = props => h(TaskNotifier, {
          ...props, t, audio, locale: ctx.locale, openSession,
          settingsStore, configForm, subscribePreview,
        });
        const Settings = props => h(SettingsPanel, {
          ...props, t, locale: ctx.locale, form: configForm, preview,
        });
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'dsh-task-notifier',
          order: 120,
          label: () => t('region'),
        }, Notifier));
        ctx.slots.inject('plugins.row.config', () => ctx.slots.register({
          name: 'plugins.row.config',
          key: 'dsh-task-alert-center#task-notifier',
        }, Settings));
      },
    };
  },
});
