window.__ModuleLoader__.load({
  id: 'dsh-sticky-notes',
  factory(require) {
    const React = require('react');
    const { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } = React;
    const h = React.createElement;

    const NS = 'sticky-notes';
    const PANEL_ID = 'sticky-notes';
    const API_PATH = '/sticky-notes/api';
    const MAX_TEXT = 4000;
    const COLORS = ['amber', 'rose', 'sky', 'mint', 'violet'];
    const FALLBACK_T = (key) => key;
    const FALLBACK_LOCALE = Object.freeze({ active: 'en', locales: [], revision: 0 });

    const CSS = `
.snw-page {
  box-sizing: border-box;
  height: 100%;
  overflow: hidden auto;
  padding: calc(28px + var(--dsh-frame-top-clearance, 0px)) clamp(24px, 4vw, 48px) 48px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
}
.snw-inner {
  box-sizing: border-box;
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.snw-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.snw-heading { min-width: 0; }
.snw-title {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 20px;
  font-weight: 500;
  line-height: 28px;
}
.snw-subtitle {
  margin: 4px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.snw-count {
  flex: none;
  display: inline-flex;
  align-items: center;
  height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  border: .5px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
}
.snw-composer {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  border-radius: 14px;
  border: .5px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
}
.snw-composer:focus-within {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, var(--dsw-alias-border-l1));
}
.snw-composer-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.snw-composer-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
  min-width: 0;
  margin-left: auto;
}
.snw-hint {
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
}
.snw-textarea {
  box-sizing: border-box;
  width: 100%;
  min-height: 80px;
  resize: vertical;
  padding: 10px 12px;
  border-radius: 10px;
  border: .5px solid var(--dsw-alias-border-l2);
  outline: none;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
}
.snw-textarea::placeholder {
  color: var(--dsw-alias-label-secondary);
  opacity: .7;
}
.snw-textarea:focus {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-brand-primary);
}
.snw-textarea[readonly] { opacity: .75; }
.snw-btn {
  appearance: none;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  border: .5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color .12s, border-color .12s, color .12s;
}
.snw-btn:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, var(--dsw-alias-bg-layer-1));
}
.snw-btn:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.snw-btn:disabled { opacity: .5; cursor: default; }
.snw-btn.snw-btn-primary {
  border-color: var(--dsw-alias-brand-primary);
  background: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-bg-base);
}
.snw-btn.snw-btn-primary:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 86%, var(--dsw-alias-label-primary));
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 86%, var(--dsw-alias-label-primary));
}
.snw-btn.snw-btn-danger {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l2));
  color: var(--dsw-alias-state-error-primary);
}
.snw-btn.snw-btn-danger:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, var(--dsw-alias-bg-layer-1));
}
.snw-textbtn {
  appearance: none;
  height: 26px;
  padding: 0 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
}
.snw-textbtn:hover:not(:disabled) {
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
}
.snw-textbtn:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.snw-textbtn:disabled { opacity: .5; cursor: default; }
.snw-color-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.snw-color-label {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
}
.snw-swatches {
  display: flex;
  align-items: center;
  gap: 6px;
}
.snw-swatch {
  position: relative;
  flex: none;
  width: 18px;
  height: 18px;
  padding: 0;
  border-radius: 50%;
  border: 1.5px solid transparent;
  background: var(--snw-swatch-bg);
  box-shadow: inset 0 0 0 .5px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent);
  cursor: pointer;
}
.snw-swatches-sm .snw-swatch { width: 14px; height: 14px; }
.snw-swatch:hover { box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent); }
.snw-swatch[aria-pressed="true"] {
  border-color: var(--dsw-alias-label-primary);
  box-shadow: none;
}
.snw-swatch:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.snw-swatch[data-color="amber"] { --snw-swatch-bg: var(--dsw-alias-state-warn-primary); }
.snw-swatch[data-color="rose"] { --snw-swatch-bg: var(--dsw-alias-state-error-primary); }
.snw-swatch[data-color="sky"] { --snw-swatch-bg: var(--dsw-alias-brand-primary); }
.snw-swatch[data-color="mint"] { --snw-swatch-bg: var(--dsw-alias-state-success-primary); }
.snw-swatch[data-color="violet"] {
  --snw-swatch-bg: color-mix(in srgb, var(--dsw-alias-brand-primary) 58%, var(--dsw-alias-state-error-primary));
}
.snw-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.snw-search {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 220px;
  max-width: 340px;
}
.snw-search-input {
  box-sizing: border-box;
  width: 100%;
  height: 34px;
  padding: 0 32px 0 12px;
  border-radius: 9px;
  border: .5px solid var(--dsw-alias-border-l2);
  outline: none;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
}
.snw-search-input::placeholder {
  color: var(--dsw-alias-label-secondary);
  opacity: .7;
}
.snw-search-input:focus {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-brand-primary);
}
.snw-search-input::-webkit-search-cancel-button { display: none; }
.snw-search-clear {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
}
.snw-search-clear:hover {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.snw-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
  align-items: start;
}
.snw-note[data-color="amber"] { --snw-accent: var(--dsw-alias-state-warn-primary); }
.snw-note[data-color="rose"] { --snw-accent: var(--dsw-alias-state-error-primary); }
.snw-note[data-color="sky"] { --snw-accent: var(--dsw-alias-brand-primary); }
.snw-note[data-color="mint"] { --snw-accent: var(--dsw-alias-state-success-primary); }
.snw-note[data-color="violet"] {
  --snw-accent: color-mix(in srgb, var(--dsw-alias-brand-primary) 58%, var(--dsw-alias-state-error-primary));
}
.snw-note {
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  padding: 12px;
  border-radius: 12px;
  border: .5px solid color-mix(in srgb, var(--snw-accent) 32%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--snw-accent) 13%, var(--dsw-alias-bg-layer-1));
  box-shadow: 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.snw-note-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.snw-note-left {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.snw-pin {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--snw-accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--snw-accent) 22%, transparent);
}
.snw-note-status {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
}
.snw-note-input {
  min-height: 92px;
  padding: 6px;
  border-color: transparent;
  border-radius: 8px;
  background: transparent;
  resize: vertical;
}
.snw-note-input::placeholder {
  color: var(--dsw-alias-label-secondary);
  opacity: .7;
}
.snw-note-input:focus {
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 70%, transparent);
  border-color: var(--snw-accent);
  box-shadow: none;
}
.snw-note-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 22px;
}
.snw-note-meta {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
}
.snw-confirm {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding-top: 2px;
}
.snw-confirm-text {
  margin-right: auto;
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 18px;
}
.snw-confirm .snw-btn { height: 28px; padding: 0 10px; font-size: 12px; }
.snw-inline-error {
  margin: 0;
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
  line-height: 18px;
  word-break: break-word;
}
.snw-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-sizing: border-box;
  padding: 48px 24px;
  text-align: center;
  border-radius: 14px;
  border: 1px dashed var(--dsw-alias-border-l2);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 55%, transparent);
  color: var(--dsw-alias-label-secondary);
}
.snw-placeholder-icon {
  margin-bottom: 4px;
  color: var(--dsw-alias-label-secondary);
  opacity: .8;
  display: inline-flex;
}
.snw-placeholder-title {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}
.snw-placeholder-body {
  margin: 0;
  max-width: 420px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  word-break: break-word;
}
.snw-placeholder-error .snw-placeholder-title { color: var(--dsw-alias-state-error-primary); }
.snw-spinner {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-brand-primary);
  animation: snw-spin .8s linear infinite;
}
@keyframes snw-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .snw-spinner { animation: none; }
  .snw-btn { transition: none; }
}
`;

    const DICT = {
      en: {
        nav: 'Sticky notes',
        title: 'Sticky notes',
        subtitle: 'Capture ideas as they come. They stay on this wall until you need them.',
        countOne: '1 note',
        countMany: '{count} notes',
        search: 'Search notes',
        searchPlaceholder: 'Search notes…',
        clearSearch: 'Clear search',
        composerLabel: 'New note',
        placeholder: 'What are you thinking about?',
        composerHint: 'Ctrl/⌘ + Enter to pin',
        add: 'Pin note',
        adding: 'Pinning…',
        color: 'Color',
        loading: 'Loading notes…',
        loadFailed: 'Could not load your notes.',
        retry: 'Try again',
        emptyTitle: 'The wall is empty',
        emptyBody: 'Write an idea above and pin it to the wall. It will be here the next time you come back.',
        noResults: 'No notes match your search.',
        createFailed: 'Could not add the note. Try again.',
        saveFailed: 'Could not save the note. Try again.',
        deleteFailed: 'Could not delete the note. Try again.',
        emptyError: 'A note cannot be empty. Delete it instead if you no longer need it.',
        noteTextLabel: 'Note text',
        notePlaceholder: 'Write your note…',
        saving: 'Saving…',
        saved: 'Saved',
        delete: 'Delete',
        deleteConfirm: 'Delete this note?',
        confirmDelete: 'Delete',
        cancel: 'Cancel',
        deleting: 'Deleting…',
        createdAt: 'Added {time}',
        updatedAt: 'Edited {time}',
        'color.amber': 'Amber',
        'color.rose': 'Rose',
        'color.sky': 'Sky',
        'color.mint': 'Mint',
        'color.violet': 'Violet',
      },
      zh: {
        nav: '便签墙',
        title: '灵感便签墙',
        subtitle: '随手记下每一个灵感，它们会一直留在这面墙上。',
        countOne: '1 张便签',
        countMany: '{count} 张便签',
        search: '搜索便签',
        searchPlaceholder: '搜索便签…',
        clearSearch: '清除搜索',
        composerLabel: '新建便签',
        placeholder: '此刻有什么想法？',
        composerHint: 'Ctrl/⌘ + Enter 贴上',
        add: '贴上便签',
        adding: '正在贴…',
        color: '颜色',
        loading: '正在读取便签…',
        loadFailed: '无法读取便签。',
        retry: '重试',
        emptyTitle: '这面墙还空着',
        emptyBody: '在上方写下第一个想法，把它贴到墙上。下次回来时，它还会在这里。',
        noResults: '没有找到匹配的便签。',
        createFailed: '添加便签失败，请重试。',
        saveFailed: '保存便签失败，请重试。',
        deleteFailed: '删除便签失败，请重试。',
        emptyError: '便签内容不能为空。如果不再需要，请删除这张便签。',
        noteTextLabel: '便签内容',
        notePlaceholder: '写点什么…',
        saving: '正在保存…',
        saved: '已保存',
        delete: '删除',
        deleteConfirm: '要删除这张便签吗？',
        confirmDelete: '删除',
        cancel: '取消',
        deleting: '正在删除…',
        createdAt: '添加于 {time}',
        updatedAt: '编辑于 {time}',
        'color.amber': '琥珀黄',
        'color.rose': '玫瑰粉',
        'color.sky': '天空蓝',
        'color.mint': '薄荷绿',
        'color.violet': '紫罗兰',
      },
    };

    function apiPath() {
      if (typeof document === 'undefined') return API_PATH;
      return new URL(API_PATH.replace(/^\/+/, ''), document.baseURI).pathname;
    }

    async function request(method, body) {
      const init = { method, cache: 'no-store' };
      if (body !== undefined) {
        init.headers = { 'content-type': 'application/json' };
        init.body = JSON.stringify(body);
      }
      let response;
      try {
        response = await fetch(apiPath(), init);
      } catch {
        throw new Error('The notes service could not be reached.');
      }
      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      if (!response.ok || !payload || payload.ok !== true) {
        const message =
          payload && typeof payload.error === 'string' && payload.error.length > 0
            ? payload.error
            : `Request failed (HTTP ${response.status}).`;
        const error = new Error(message);
        error.status = response.status;
        throw error;
      }
      return payload;
    }

    function formatTime(timestamp, locale) {
      try {
        return new Intl.DateTimeFormat(locale || undefined, {
          dateStyle: 'medium',
          timeStyle: 'short',
        }).format(new Date(timestamp));
      } catch {
        return new Date(timestamp).toLocaleString();
      }
    }

    function useActiveLocale(locale) {
      const subscribe = useCallback(
        (notify) => {
          if (locale && typeof locale.subscribe === 'function') return locale.subscribe(notify);
          return () => {};
        },
        [locale],
      );
      const getSnapshot = useCallback(() => {
        if (locale && typeof locale.getSnapshot === 'function') return locale.getSnapshot();
        return FALLBACK_LOCALE;
      }, [locale]);
      const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
      return snapshot && typeof snapshot.active === 'string' ? snapshot.active : 'en';
    }

    function SidebarIcon({ size }) {
      const edge = typeof size === 'number' && size > 0 ? size : 16;
      return h(
        'svg',
        {
          width: edge,
          height: edge,
          viewBox: '0 0 20 20',
          fill: 'none',
          'aria-hidden': true,
          style: { display: 'block', flex: 'none' },
        },
        h('path', {
          d: 'M4.5 3.5h11a1 1 0 0 1 1 1v8.9a1 1 0 0 1-.29.71l-2.6 2.6a1 1 0 0 1-.71.29h-8.4a1 1 0 0 1-1-1v-11.5a1 1 0 0 1 1-1Z',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: 'M13 17.1v-2.2a1 1 0 0 1 1-1h2.2',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: 'M7 8.2h6M7 10.9h3.8',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
        }),
      );
    }

    function ColorPicker({ t, value, onChange, compact }) {
      return h(
        'div',
        {
          className: compact ? 'snw-swatches snw-swatches-sm' : 'snw-swatches',
          role: 'group',
          'aria-label': t('color'),
        },
        COLORS.map((color) =>
          h('button', {
            key: color,
            type: 'button',
            className: 'snw-swatch',
            'data-color': color,
            'aria-label': t('color.' + color),
            'aria-pressed': value === color ? 'true' : 'false',
            title: t('color.' + color),
            onClick: () => onChange(color),
          }),
        ),
      );
    }

    function LoadingState({ t }) {
      return h(
        'div',
        { className: 'snw-placeholder', role: 'status', 'aria-live': 'polite' },
        h('span', { className: 'snw-spinner', 'aria-hidden': true }),
        h('p', { className: 'snw-placeholder-body' }, t('loading')),
      );
    }

    function MessageState({ t, tone, title, detail, actionLabel, onAction }) {
      return h(
        'div',
        {
          className: 'snw-placeholder' + (tone === 'error' ? ' snw-placeholder-error' : ''),
          role: tone === 'error' ? 'alert' : undefined,
        },
        h('div', { className: 'snw-placeholder-icon' }, h(SidebarIcon, { size: 40 })),
        title ? h('h2', { className: 'snw-placeholder-title' }, title) : null,
        detail ? h('p', { className: 'snw-placeholder-body' }, detail) : null,
        actionLabel
          ? h(
              'button',
              {
                type: 'button',
                className: 'snw-btn',
                onClick: onAction,
              },
              actionLabel,
            )
          : null,
      );
    }

    function Composer({ t, onAdd }) {
      const [text, setText] = useState('');
      const [color, setColor] = useState('amber');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState(null);
      const inputRef = useRef(null);
      const value = text.trim();

      const submit = useCallback(async () => {
        if (busy) return;
        const current = text.trim();
        if (current.length === 0) return;
        setBusy(true);
        setError(null);
        try {
          await onAdd({ text: current, color });
          setText((latest) => (latest === text ? '' : latest));
          if (inputRef.current && typeof inputRef.current.focus === 'function') inputRef.current.focus();
        } catch {
          setError(t('createFailed'));
        } finally {
          setBusy(false);
        }
      }, [busy, color, onAdd, t, text]);

      const onKeyDown = useCallback(
        (event) => {
          if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            event.preventDefault();
            void submit();
          }
        },
        [submit],
      );

      return h(
        'div',
        { className: 'snw-composer' },
        h('textarea', {
          ref: inputRef,
          className: 'snw-textarea',
          value: text,
          rows: 3,
          maxLength: MAX_TEXT,
          placeholder: t('placeholder'),
          'aria-label': t('composerLabel'),
          onChange: (event) => {
            setText(event.target.value);
            if (error !== null) setError(null);
          },
          onKeyDown,
        }),
        h(
          'div',
          { className: 'snw-composer-foot' },
          h(
            'div',
            { className: 'snw-color-row' },
            h('span', { className: 'snw-color-label' }, t('color')),
            h(ColorPicker, { t, value: color, onChange: setColor }),
          ),
          h(
            'div',
            { className: 'snw-composer-actions' },
            error !== null
              ? h('span', { className: 'snw-inline-error', role: 'alert' }, error)
              : h('span', { className: 'snw-hint' }, t('composerHint')),
            h(
              'button',
              {
                type: 'button',
                className: 'snw-btn snw-btn-primary',
                disabled: busy || value.length === 0,
                onClick: () => {
                  void submit();
                },
              },
              busy ? t('adding') : t('add'),
            ),
          ),
        ),
      );
    }

    function NoteCard({ note, t, locale, onUpdate, onDelete }) {
      const [draft, setDraft] = useState(note.text);
      const [saving, setSaving] = useState(false);
      const [saved, setSaved] = useState(false);
      const [error, setError] = useState(null);
      const [confirmDelete, setConfirmDelete] = useState(false);
      const [deleting, setDeleting] = useState(false);
      const skipBlurRef = useRef(false);

      useEffect(() => {
        setDraft(note.text);
        setSaved(false);
        setError(null);
        setConfirmDelete(false);
      }, [note.id]);

      useEffect(() => {
        if (!saved) return undefined;
        const timer = setTimeout(() => setSaved(false), 2000);
        return () => clearTimeout(timer);
      }, [saved]);

      const save = useCallback(async () => {
        if (saving || deleting) return;
        const value = draft.trim();
        if (value === note.text) {
          if (draft !== value) setDraft(value);
          return;
        }
        if (value.length === 0) {
          setError(t('emptyError'));
          return;
        }
        setSaving(true);
        setError(null);
        setSaved(false);
        try {
          await onUpdate(note.id, { text: value });
          setDraft(value);
          setSaved(true);
        } catch {
          setError(t('saveFailed'));
        } finally {
          setSaving(false);
        }
      }, [deleting, draft, note.id, note.text, onUpdate, saving, t]);

      const chooseColor = useCallback(
        async (color) => {
          if (color === note.color || deleting) return;
          setError(null);
          try {
            await onUpdate(note.id, { color });
          } catch {
            setError(t('saveFailed'));
          }
        },
        [deleting, note.color, note.id, onUpdate, t],
      );

      const remove = useCallback(async () => {
        if (deleting) return;
        setDeleting(true);
        setError(null);
        try {
          await onDelete(note.id);
        } catch {
          setDeleting(false);
          setConfirmDelete(false);
          setError(t('deleteFailed'));
        }
      }, [deleting, note.id, onDelete, t]);

      const edited = note.updatedAt > note.createdAt + 1000;
      const meta = edited
        ? t('updatedAt', { time: formatTime(note.updatedAt, locale) })
        : t('createdAt', { time: formatTime(note.createdAt, locale) });

      return h(
        'article',
        { className: 'snw-note', 'data-color': note.color },
        h(
          'div',
          { className: 'snw-note-top' },
          h(
            'div',
            { className: 'snw-note-left' },
            h('span', { className: 'snw-pin', 'aria-hidden': true }),
            h(
              'span',
              { className: 'snw-note-status', role: 'status' },
              saving ? t('saving') : error !== null ? '' : saved ? t('saved') : '',
            ),
          ),
          h(ColorPicker, { t, value: note.color, onChange: chooseColor, compact: true }),
        ),
        h('textarea', {
          className: 'snw-textarea snw-note-input',
          value: draft,
          rows: 4,
          maxLength: MAX_TEXT,
          readOnly: saving || deleting,
          placeholder: t('notePlaceholder'),
          'aria-label': t('noteTextLabel'),
          onChange: (event) => {
            setDraft(event.target.value);
            if (error !== null) setError(null);
            if (saved) setSaved(false);
          },
          onBlur: () => {
            if (skipBlurRef.current) {
              skipBlurRef.current = false;
              return;
            }
            void save();
          },
          onKeyDown: (event) => {
            if (saving || deleting) return;
            if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
              event.preventDefault();
              event.currentTarget.blur();
            } else if (event.key === 'Escape') {
              event.preventDefault();
              skipBlurRef.current = true;
              setDraft(note.text);
              setError(null);
              event.currentTarget.blur();
            }
          },
        }),
        error !== null ? h('p', { className: 'snw-inline-error', role: 'alert' }, error) : null,
        h(
          'div',
          { className: 'snw-note-foot' },
          h('span', { className: 'snw-note-meta' }, meta),
          confirmDelete
            ? null
            : h(
                'button',
                {
                  type: 'button',
                  className: 'snw-textbtn',
                  disabled: deleting,
                  onClick: () => setConfirmDelete(true),
                },
                t('delete'),
              ),
        ),
        confirmDelete
          ? h(
              'div',
              { className: 'snw-confirm' },
              h('span', { className: 'snw-confirm-text' }, t('deleteConfirm')),
              h(
                'button',
                {
                  type: 'button',
                  className: 'snw-btn snw-btn-danger',
                  disabled: deleting,
                  onClick: () => {
                    void remove();
                  },
                },
                deleting ? t('deleting') : t('confirmDelete'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'snw-btn',
                  disabled: deleting,
                  onClick: () => setConfirmDelete(false),
                },
                t('cancel'),
              ),
            )
          : null,
      );
    }

    function NotesWallApp(props) {
      const t = typeof props.t === 'function' ? props.t : FALLBACK_T;
      const activeLocale = useActiveLocale(props.locale);
      const [notes, setNotes] = useState([]);
      const [loading, setLoading] = useState(true);
      const [loadError, setLoadError] = useState(null);
      const [query, setQuery] = useState('');
      const [reloadKey, setReloadKey] = useState(0);

      useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setLoadError(null);
        request('GET')
          .then((data) => {
            if (cancelled) return;
            setNotes(Array.isArray(data.notes) ? data.notes : []);
          })
          .catch((error) => {
            if (!cancelled) setLoadError(error instanceof Error ? error.message : String(error));
          })
          .finally(() => {
            if (!cancelled) setLoading(false);
          });
        return () => {
          cancelled = true;
        };
      }, [reloadKey]);

      const addNote = useCallback(async (input) => {
        const data = await request('POST', { action: 'create', ...input });
        if (!data.note) throw new Error('The notes service returned an unexpected response.');
        setNotes((current) =>
          current.some((note) => note.id === data.note.id) ? current : [data.note, ...current],
        );
        return data.note;
      }, []);

      const updateNote = useCallback(async (id, patch) => {
        const data = await request('POST', { action: 'update', id, ...patch });
        if (!data.note) throw new Error('The notes service returned an unexpected response.');
        setNotes((current) =>
          current.map((note) =>
            note.id === id && data.note.updatedAt >= note.updatedAt ? data.note : note,
          ),
        );
        return data.note;
      }, []);

      const deleteNote = useCallback(async (id) => {
        await request('POST', { action: 'delete', id });
        setNotes((current) => current.filter((note) => note.id !== id));
      }, []);

      const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase();
        if (needle.length === 0) return notes;
        return notes.filter((note) => note.text.toLowerCase().includes(needle));
      }, [notes, query]);

      const count = notes.length;
      const countLabel = count === 1 ? t('countOne') : t('countMany', { count });

      return h(
        'div',
        { className: 'snw-page' },
        h('style', null, CSS),
        h(
          'div',
          { className: 'snw-inner' },
          h(
            'header',
            { className: 'snw-head' },
            h(
              'div',
              { className: 'snw-heading' },
              h('h1', { className: 'snw-title' }, t('title')),
              h('p', { className: 'snw-subtitle' }, t('subtitle')),
            ),
            !loading && loadError === null && count > 0
              ? h('span', { className: 'snw-count', 'aria-live': 'polite' }, countLabel)
              : null,
          ),
          h(Composer, { t, onAdd: addNote }),
          !loading && loadError === null && count > 0
            ? h(
                'div',
                { className: 'snw-toolbar' },
                h(
                  'div',
                  { className: 'snw-search' },
                  h('input', {
                    type: 'search',
                    className: 'snw-search-input',
                    value: query,
                    placeholder: t('searchPlaceholder'),
                    'aria-label': t('search'),
                    onChange: (event) => setQuery(event.target.value),
                  }),
                  query.length > 0
                    ? h(
                        'button',
                        {
                          type: 'button',
                          className: 'snw-search-clear',
                          'aria-label': t('clearSearch'),
                          title: t('clearSearch'),
                          onClick: () => setQuery(''),
                        },
                        '×',
                      )
                    : null,
                ),
              )
            : null,
          loading
            ? h(LoadingState, { t })
            : loadError !== null
              ? h(MessageState, {
                  t,
                  tone: 'error',
                  title: t('loadFailed'),
                  detail: loadError,
                  actionLabel: t('retry'),
                  onAction: () => setReloadKey((key) => key + 1),
                })
              : count === 0
                ? h(MessageState, {
                    t,
                    title: t('emptyTitle'),
                    detail: t('emptyBody'),
                  })
                : filtered.length === 0
                  ? h(MessageState, {
                      t,
                      title: t('noResults'),
                      actionLabel: t('clearSearch'),
                      onAction: () => setQuery(''),
                    })
                  : h(
                      'div',
                      { className: 'snw-grid' },
                      filtered.map((note) =>
                        h(NoteCard, {
                          key: note.id,
                          note,
                          t,
                          locale: activeLocale,
                          onUpdate: updateNote,
                          onDelete: deleteNote,
                        }),
                      ),
                    ),
        ),
      );
    }

    function apply(ctx) {
      ctx.effect(
        () => ctx.locale.register(NS, { zh: DICT.zh, en: DICT.en }),
        'sticky-notes: dictionaries',
      );
      const t = ctx.locale.bind(NS);

      ctx.slots.inject('sidebar.panellist', () =>
        ctx.slots.register(
          {
            name: 'sidebar.panellist',
            id: PANEL_ID,
            order: 25,
            label: () => t('nav'),
            locale: NS,
          },
          SidebarIcon,
        ),
      );

      ctx.slots.inject('main', () =>
        ctx.slots.register(
          {
            name: 'main',
            key: PANEL_ID,
            locale: NS,
            inject: () => ({ locale: ctx.locale }),
          },
          NotesWallApp,
        ),
      );
    }

    return {
      inject: ['slots', 'locale'],
      apply,
    };
  },
});
