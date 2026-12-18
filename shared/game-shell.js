(() => {
  'use strict';

  const STORAGE_KEY = 'browser-games-style';
  const STYLES = new Set(['panda', 'night', 'contrast']);
  const root = document.documentElement;
  const inputListeners = new Set();
  const fullscreenListeners = new Set();
  let fullscreenActive = false;
  let nativeFullscreenEntered = false;

  function detectInitialTouch() {
    const coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    const noHover = !!(window.matchMedia && window.matchMedia('(hover: none)').matches);
    const points = Number(navigator.maxTouchPoints || 0);
    return coarse || (noHover && points > 0);
  }

  let inputMode = detectInitialTouch() ? 'touch' : 'pointer';
  root.dataset.inputMode = inputMode;
  root.dataset.hasTouch = String(detectInitialTouch() || ('ontouchstart' in window) || Number(navigator.maxTouchPoints || 0) > 0);

  function setInputMode(nextMode) {
    const mode = nextMode === 'touch' ? 'touch' : 'pointer';
    if (mode === inputMode) return;
    inputMode = mode;
    root.dataset.inputMode = mode;
    inputListeners.forEach(fn => {
      try { fn(mode); } catch (_error) { /* Zuhörer dürfen nicht stören. */ }
    });
    try {
      window.dispatchEvent(new CustomEvent('game:inputmode', { detail: { mode } }));
    } catch (_error) { /* optional */ }
  }

  document.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') {
      root.dataset.hasTouch = 'true';
      setInputMode('touch');
    } else if (event.pointerType === 'mouse') {
      setInputMode('pointer');
    }
  }, { capture: true, passive: true });

  document.addEventListener('touchstart', () => {
    root.dataset.hasTouch = 'true';
    setInputMode('touch');
  }, { capture: true, passive: true });

  function getNativeFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function syncFullscreenUI() {
    if (fullscreenActive) root.dataset.gameFullscreen = 'true';
    else delete root.dataset.gameFullscreen;
    document.querySelectorAll('.game-fullscreen-toggle').forEach(button => {
      button.setAttribute('aria-pressed', fullscreenActive ? 'true' : 'false');
      button.setAttribute('aria-label', fullscreenActive ? 'Vollbild beenden' : 'Vollbild einschalten');
      button.title = fullscreenActive
        ? 'Vollbildmodus beenden'
        : 'Vollbildmodus (nur Spielstand, Einstellungen & Spielfeld)';
      const icon = button.querySelector('.game-sound-icon');
      const text = button.querySelector('.game-sound-text');
      if (icon) icon.textContent = fullscreenActive ? '✕' : '⛶';
      if (text) text.textContent = fullscreenActive ? 'Vollbild aus' : 'Vollbild';
    });
  }

  function notifyFullscreenChange() {
    fullscreenListeners.forEach(fn => {
      try { fn(fullscreenActive); } catch (_error) { /* optional */ }
    });
    try {
      window.dispatchEvent(new CustomEvent('game:fullscreenchange', { detail: { fullscreen: fullscreenActive } }));
    } catch (_error) { /* optional */ }
    window.requestAnimationFrame(() => {
      try { window.dispatchEvent(new Event('resize')); } catch (_error) { /* optional */ }
    });
  }

  function setFullscreen(enabled) {
    const next = Boolean(enabled);
    if (next === fullscreenActive) return;
    fullscreenActive = next;
    syncFullscreenUI();
    if (next) {
      nativeFullscreenEntered = false;
      const req = root.requestFullscreen || root.webkitRequestFullscreen;
      if (typeof req === 'function' && !getNativeFullscreenElement()) {
        try {
          const maybePromise = req.call(root);
          if (maybePromise && typeof maybePromise.catch === 'function') {
            maybePromise.catch(() => { /* CSS-Vollbild-Fallback bleibt aktiv. */ });
          }
        } catch (_error) { /* CSS-Vollbild-Fallback bleibt aktiv. */ }
      }
    } else {
      nativeFullscreenEntered = false;
      if (getNativeFullscreenElement()) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (typeof exit === 'function') {
          try {
            const maybePromise = exit.call(document);
            if (maybePromise && typeof maybePromise.catch === 'function') {
              maybePromise.catch(() => { /* optional */ });
            }
          } catch (_error) { /* optional */ }
        }
      }
    }
    notifyFullscreenChange();
  }

  function toggleFullscreen() {
    setFullscreen(!fullscreenActive);
  }

  function handleNativeFullscreenChange() {
    const nativeEl = getNativeFullscreenElement();
    if (nativeEl) {
      nativeFullscreenEntered = true;
      if (!fullscreenActive) {
        fullscreenActive = true;
        syncFullscreenUI();
      }
      notifyFullscreenChange();
    } else if (nativeFullscreenEntered) {
      nativeFullscreenEntered = false;
      if (fullscreenActive) {
        fullscreenActive = false;
        syncFullscreenUI();
        notifyFullscreenChange();
      }
    }
  }

  document.addEventListener('fullscreenchange', handleNativeFullscreenChange);
  document.addEventListener('webkitfullscreenchange', handleNativeFullscreenChange);

  window.GameShell = Object.freeze({
    getInputMode: () => inputMode,
    isTouchMode: () => inputMode === 'touch',
    hasTouchCapability: () => root.dataset.hasTouch === 'true',
    setInputMode,
    onInputModeChange(listener) {
      if (typeof listener === 'function') inputListeners.add(listener);
      return () => inputListeners.delete(listener);
    },
    isFullscreen: () => fullscreenActive,
    setFullscreen,
    toggleFullscreen,
    onFullscreenChange(listener) {
      if (typeof listener === 'function') fullscreenListeners.add(listener);
      return () => fullscreenListeners.delete(listener);
    },
    getStyle: () => root.dataset.gameStyle || 'panda',
    setStyle: style => applyStyle(style, true)
  });

  function readStyle() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return STYLES.has(saved) ? saved : 'panda';
    } catch (_error) {
      return 'panda';
    }
  }

  function applyStyle(style, persist) {
    const next = STYLES.has(style) ? style : 'panda';
    root.dataset.gameStyle = next;
    document.querySelectorAll('.game-style-control select').forEach(select => {
      if (select.value !== next) select.value = next;
    });
    if (persist) {
      try { window.localStorage.setItem(STORAGE_KEY, next); } catch (_error) { /* Storage can be unavailable. */ }
    }
  }

  applyStyle(readStyle(), false);

  function createStylePicker() {
    const label = document.createElement('label');
    label.className = 'game-style-control';
    const text = document.createElement('span');
    text.textContent = 'Ansicht';
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Darstellung wählen');
    const choices = [
      ['panda', 'Panda hell'],
      ['night', 'Nacht'],
      ['contrast', 'Kontrast']
    ];
    choices.forEach(([value, caption]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = caption;
      select.append(option);
    });
    select.value = root.dataset.gameStyle;
    select.addEventListener('change', () => applyStyle(select.value, true));
    label.append(text, select);
    return label;
  }

  /* Ton-Schalter: nutzt window.GameAudio (shared/game-audio.js), falls geladen. */
  function createSoundToggle() {
    const audio = window.GameAudio;
    if (!audio || !audio.isSupported()) return null;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'game-sound-toggle';
    const icon = document.createElement('span');
    icon.className = 'game-sound-icon';
    icon.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.className = 'game-sound-text';
    button.append(icon, text);
    function sync() {
      const muted = audio.isMuted();
      button.setAttribute('aria-pressed', muted ? 'false' : 'true');
      button.setAttribute('aria-label', muted ? 'Ton einschalten' : 'Ton ausschalten');
      button.title = muted ? 'Ton ist aus' : 'Ton ist an';
      icon.textContent = muted ? '🔇' : '🔊';
      text.textContent = muted ? 'Ton aus' : 'Ton an';
      button.classList.toggle('is-muted', muted);
    }
    button.addEventListener('click', () => {
      audio.toggle();
      if (!audio.isMuted()) audio.play('tap');
    });
    audio.onChange(sync);
    sync();
    return button;
  }

  function createFullscreenToggle() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'game-sound-toggle game-fullscreen-toggle';
    const icon = document.createElement('span');
    icon.className = 'game-sound-icon';
    icon.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.className = 'game-sound-text';
    button.append(icon, text);
    button.addEventListener('click', () => {
      toggleFullscreen();
      if (window.GameAudio && !window.GameAudio.isMuted()) window.GameAudio.play('tap');
    });
    return button;
  }

  const dialogState = new WeakMap();
  let lastPageFocus = null;
  document.addEventListener('focusin', event => {
    if (!event.target.closest('[role="dialog"]:not([hidden])')) lastPageFocus = event.target;
  }, true);

  function focusableElements(dialog) {
    return [...dialog.querySelectorAll('button:not([disabled]):not([hidden]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter(element => !element.closest('[hidden]'));
  }

  function activateDialog(dialog) {
    if (dialogState.has(dialog)) return;
    const inerted = [];
    let branch = dialog;
    while (branch.parentElement && branch.parentElement !== document.documentElement) {
      const parent = branch.parentElement;
      [...parent.children].forEach(sibling => {
        if (sibling !== branch && !sibling.inert && !sibling.classList.contains('game-fx-canvas')) {
          sibling.inert = true;
          inerted.push(sibling);
        }
      });
      branch = parent;
      if (parent === document.body) break;
    }
    const active = document.activeElement;
    const state = { previous: dialog.contains(active) ? lastPageFocus : active, inerted };
    dialogState.set(dialog, state);
    const focusables = focusableElements(dialog);
    (focusables[0] || dialog).focus({ preventScroll: true });
  }

  function deactivateDialog(dialog) {
    const state = dialogState.get(dialog);
    if (!state) return;
    state.inerted.forEach(element => { element.inert = false; });
    dialogState.delete(dialog);
    if (state.previous && state.previous.isConnected && typeof state.previous.focus === 'function') {
      state.previous.focus({ preventScroll: true });
    }
  }

  function syncDialog(dialog) {
    if (dialog.hidden) deactivateDialog(dialog);
    else activateDialog(dialog);
  }

  function boot() {
    const header = document.querySelector('.site-header, header.top, body > header');
    if (header && !header.querySelector('.game-toolbar')) {
      const toolbar = document.createElement('div');
      toolbar.className = 'game-toolbar';
      const backLink = header.querySelector('a.back-link, a.back');
      if (backLink) {
        const formerParent = backLink.parentElement;
        backLink.textContent = '← Spieleübersicht';
        backLink.setAttribute('aria-label', 'Zur Spieleübersicht');
        toolbar.append(backLink);
        if (formerParent && formerParent.matches('nav') && formerParent.children.length === 0) formerParent.remove();
      }
      const controls = document.createElement('div');
      controls.className = 'game-toolbar-controls';
      const soundToggle = createSoundToggle();
      if (soundToggle) controls.append(soundToggle);
      controls.append(createStylePicker());
      if (backLink) controls.append(createFullscreenToggle());
      toolbar.append(controls);
      header.prepend(toolbar);
      syncFullscreenUI();
    }

    const dialogs = [...document.querySelectorAll('[role="dialog"]')];
    dialogs.forEach(dialog => {
      if (!dialog.hasAttribute('tabindex')) dialog.tabIndex = -1;
      dialog.addEventListener('keydown', event => {
        if (event.key !== 'Tab' || dialog.hidden) return;
        const focusables = focusableElements(dialog);
        if (!focusables.length) {
          event.preventDefault();
          dialog.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      });
      syncDialog(dialog);
    });

    const observer = new MutationObserver(records => {
      records.forEach(record => syncDialog(record.target));
    });
    dialogs.forEach(dialog => observer.observe(dialog, { attributes: true, attributeFilter: ['hidden'] }));
  }

  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY) applyStyle(event.newValue, false);
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
