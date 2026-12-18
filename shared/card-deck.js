/* === Gemeinsames Kartenmodul (seit v2.0) ===
   window.GameCards liefert für alle Kartenspiele
   - face(element, card): baut ein Kartengesicht (Index, Pips, Bildkarte) oder eine Rückseite,
   - flip(container, mutate, options): FLIP-Animation – Karten fliegen sichtbar
     zwischen zwei Renderings (Tap-Züge, Auto-Züge, Undo, Austeilen),
   - makeDraggable(config): Pointer-Drag mit echter Kartenvorschau unter dem
     Finger, Zielhervorhebung und Rückfeder-Animation bei ungültigem Ziel,
   - deal(container): gestaffeltes Einblenden nach einem neuen Deal,
   - Vierfarb-Schalter (♦ blau, ♣ grün) in der gemeinsamen Toolbar.
   Ohne Abhängigkeiten; respektiert prefers-reduced-motion. */
(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const DECK_KEY = 'browser-games-deck';
  const SUIT_KEYS = {
    S: 'S', H: 'H', D: 'D', C: 'C',
    '♠': 'S', '♥': 'H', '♦': 'D', '♣': 'C',
    spade: 'S', heart: 'H', diamond: 'D', club: 'C',
    spades: 'S', hearts: 'H', diamonds: 'D', clubs: 'C'
  };
  const SYMBOLS = { S: '♠', H: '♥', D: '♦', C: '♣' };
  const DEFAULT_LABELS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'B', 'D', 'K'];
  // Pip-Positionen in Prozent für klassische Karten (35–83 % Höhe, unterhalb der Kopfzeile).
  const PIPS = {
    2: [[50, 36], [50, 82, 1]],
    3: [[50, 35], [50, 59], [50, 83, 1]],
    4: [[32, 36], [68, 36], [32, 82, 1], [68, 82, 1]],
    5: [[32, 36], [68, 36], [50, 59], [32, 82, 1], [68, 82, 1]],
    6: [[32, 35], [68, 35], [32, 59], [68, 59], [32, 83, 1], [68, 83, 1]],
    7: [[32, 35], [68, 35], [50, 47], [32, 59], [68, 59], [32, 83, 1], [68, 83, 1]],
    8: [[32, 35], [68, 35], [50, 47], [32, 59], [68, 59], [50, 71, 1], [32, 83, 1], [68, 83, 1]],
    9: [[32, 35], [68, 35], [32, 51], [68, 51], [50, 59], [32, 67, 1], [68, 67, 1], [32, 83, 1], [68, 83, 1]],
    10: [[32, 35], [68, 35], [50, 43], [32, 51], [68, 51], [32, 67, 1], [68, 67, 1], [50, 75, 1], [32, 83, 1], [68, 83, 1]]
  };

  const reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reducedMotion() { return !!(reduceQuery && reduceQuery.matches); }

  function suitKey(suit) {
    return SUIT_KEYS[suit] || SUIT_KEYS[String(suit).toLowerCase()] || 'S';
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(key => node.setAttribute(key, String(attrs[key])));
    }
    return node;
  }

  function suitSvg(suit) {
    const key = suitKey(suit);
    const svg = svgEl('svg', {
      viewBox: '0 0 24 24',
      class: 'pc-suit-svg',
      'aria-hidden': 'true',
      fill: 'currentColor',
      'data-suit-shape': key
    });
    if (key === 'S') {
      svg.append(svgEl('path', {
        d: 'M12 1.4 C9.1 6.3 3 10.1 3 14.4 C3 17.6 5.5 19.4 8.1 19.4 C9.6 19.4 10.7 18.7 11.2 17.8 C11 19.8 10.1 21.3 8.4 22.6 L15.6 22.6 C13.9 21.3 13 19.8 12.8 17.8 C13.3 18.7 14.4 19.4 15.9 19.4 C18.5 19.4 21 17.6 21 14.4 C21 10.1 14.9 6.3 12 1.4 Z'
      }));
    } else if (key === 'C') {
      svg.append(
        svgEl('circle', { cx: 12, cy: 6.1, r: 4.15 }),
        svgEl('circle', { cx: 6.2, cy: 13.5, r: 4.15 }),
        svgEl('circle', { cx: 17.8, cy: 13.5, r: 4.15 }),
        svgEl('circle', { cx: 12, cy: 11.8, r: 2.5 }),
        svgEl('path', { d: 'M10.8 14.6 L13.2 14.6 L15.4 22.6 L8.6 22.6 Z' })
      );
    } else if (key === 'H') {
      svg.append(svgEl('path', {
        d: 'M12 22.2 C11.3 21.6 2.2 15.1 2.2 8.7 C2.2 5 5.1 2.3 8.5 2.3 C10.4 2.3 11.5 3.6 12 5.4 C12.5 3.6 13.6 2.3 15.5 2.3 C18.9 2.3 21.8 5 21.8 8.7 C21.8 15.1 12.7 21.6 12 22.2 Z'
      }));
    } else {
      svg.append(svgEl('path', { d: 'M12 1.5 L20.9 12 L12 22.5 L3.1 12 Z' }));
    }
    return svg;
  }

  function courtCrestSvg(rank) {
    const svg = svgEl('svg', {
      viewBox: '0 0 28 20',
      class: 'pc-crest-svg',
      'aria-hidden': 'true',
      fill: 'currentColor'
    });
    if (rank === 13) {
      svg.append(
        svgEl('path', { d: 'M3 15.6 L2 5 L8.5 10.5 L14 2.6 L19.5 10.5 L26 5 L25 15.6 Z' }),
        svgEl('rect', { x: 3, y: 16.8, width: 22, height: 2, rx: 0.8 })
      );
    } else if (rank === 12) {
      svg.append(
        svgEl('path', { d: 'M4 15.6 L3.6 7 L9.5 11.5 L14 3.5 L18.5 11.5 L24.4 7 L24 15.6 Z' }),
        svgEl('circle', { cx: 14, cy: 2.3, r: 1.4 }),
        svgEl('circle', { cx: 3.8, cy: 5.5, r: 1.2 }),
        svgEl('circle', { cx: 24.2, cy: 5.5, r: 1.2 }),
        svgEl('rect', { x: 4, y: 16.8, width: 20, height: 1.8, rx: 0.8 })
      );
    } else {
      svg.append(
        svgEl('path', { d: 'M14 1.8 L22 5.2 L20.6 13.4 C19.9 16.4 17.1 18.2 14 19.2 C10.9 18.2 8.1 16.4 7.4 13.4 L6 5.2 Z' })
      );
    }
    return svg;
  }

  function span(className, text) {
    const node = document.createElement('span');
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function pipNode(key, x, y, inverted) {
    const pip = document.createElement('i');
    pip.style.left = `${x}%`;
    pip.style.top = `${y}%`;
    if (inverted) pip.classList.add('pc-inv');
    pip.append(suitSvg(key));
    return pip;
  }

  /* Räumt alle Kartenmerkmale von einem Element (z. B. leere Ablage). */
  function clear(element) {
    element.classList.remove('pc-card', 'pc-back', 'pc-ace', 'pc-court-card', 'pc-dense', 'pc-jumbo');
    delete element.dataset.suit;
    delete element.dataset.cardId;
    element.replaceChildren();
  }

  /* card: { rank: 1–13, suit: 'S'|'♠'|'spade'…, label?: 'K', faceDown?: bool, jumbo?: bool, id?: string|number } */
  function face(element, card) {
    element.classList.add('pc-card');
    element.replaceChildren();
    if (card && card.id != null) element.dataset.cardId = String(card.id);
    else delete element.dataset.cardId;
    if (!card || card.faceDown) {
      element.classList.add('pc-back');
      element.classList.remove('pc-ace', 'pc-court-card', 'pc-dense', 'pc-jumbo');
      delete element.dataset.suit;
      return element;
    }
    element.classList.remove('pc-back');
    const key = suitKey(card.suit);
    const rank = Number(card.rank);
    const label = card.label != null ? String(card.label) : DEFAULT_LABELS[rank] || String(rank);
    const isJumbo = !!(card.jumbo || document.documentElement.dataset.cardFace === 'jumbo');
    element.dataset.suit = key;
    element.classList.toggle('pc-ace', rank === 1);
    element.classList.toggle('pc-court-card', rank >= 11);
    element.classList.toggle('pc-dense', !isJumbo && rank >= 9 && rank <= 10);
    element.classList.toggle('pc-jumbo', isJumbo);

    const top = span('pc-index pc-index-top');
    const rankSpan = span(`pc-rank${label === '10' ? ' pc-rank-10' : ''}`, label);
    const pipSpan = span('pc-pip');
    pipSpan.append(suitSvg(key));
    top.append(rankSpan, pipSpan);

    const center = span('pc-center');
    if (rank === 1) {
      const medallion = span('pc-ace-medallion');
      medallion.append(suitSvg(key));
      center.append(medallion);
    } else if (rank >= 11) {
      const court = span('pc-court');
      const crest = span('pc-crest');
      crest.append(courtCrestSvg(rank));
      const courtSuit = span('pc-court-suit');
      courtSuit.append(suitSvg(key));
      court.append(crest, span('pc-letter', label), courtSuit);
      center.append(court);
    } else if (isJumbo) {
      const frame = span('pc-jumbo-frame');
      const bigSuit = suitSvg(key);
      bigSuit.classList.add('pc-jumbo-suit');
      frame.append(bigSuit);
      center.append(frame);
    } else {
      (PIPS[rank] || []).forEach(([x, y, inverted]) => center.append(pipNode(key, x, y, inverted)));
    }
    element.append(top, center);
    return element;
  }

  /* --- FLIP: Karten fliegen zwischen zwei Renderings ------------------------ */
  function collect(roots) {
    const map = new Map();
    roots.forEach(root => {
      if (!root) return;
      root.querySelectorAll('[data-card-id]').forEach(el => {
        const id = el.dataset.cardId;
        // Karten in laufender Deal-/Erschein-Animation liefern keine stabilen Rechtecke.
        if (map.has(id) || el.classList.contains('pc-deal-in') || el.classList.contains('pc-appear')) return;
        map.set(id, { el, rect: el.getBoundingClientRect(), back: el.classList.contains('pc-back') });
      });
    });
    return map;
  }

  function finishFlight(el) {
    el.classList.remove('pc-flying', 'pc-flying-settle');
    el.style.translate = '';
    el.style.zIndex = el.dataset.pcZ != null ? el.dataset.pcZ : '';
    delete el.dataset.pcZ;
    if (el._pcTimer) { window.clearTimeout(el._pcTimer); el._pcTimer = 0; }
  }

  function fly(el, dx, dy, settle) {
    if (el._pcTimer) finishFlight(el);
    el.dataset.pcZ = el.style.zIndex || '';
    el.style.transition = 'none';
    el.style.translate = `${dx}px ${dy}px`;
    void el.offsetWidth;
    el.style.transition = '';
    el.classList.add('pc-flying');
    if (settle) el.classList.add('pc-flying-settle');
    el.style.translate = '0px 0px';
    const done = event => {
      if (event && event.target !== el) return;
      el.removeEventListener('transitionend', done);
      finishFlight(el);
    };
    el.addEventListener('transitionend', done);
    el._pcTimer = window.setTimeout(done, settle ? 320 : 460);
  }

  function reveal(el) {
    el.classList.remove('pc-reveal');
    void el.offsetWidth;
    el.classList.add('pc-reveal');
    el.addEventListener('animationend', () => el.classList.remove('pc-reveal'), { once: true });
  }

  function appear(el) {
    el.classList.add('pc-appear');
    el.addEventListener('animationend', () => el.classList.remove('pc-appear'), { once: true });
  }

  /* container: Element oder Array; mutate(): Rendering; options: { overrides: Map<id, DOMRect>, appearNew: bool } */
  function flip(container, mutate, options) {
    const opts = options || {};
    if (reducedMotion() || document.visibilityState === 'hidden') { mutate(); return; }
    const roots = Array.isArray(container) ? container : [container];
    const first = collect(roots);
    if (opts.overrides) opts.overrides.forEach((rect, id) => first.set(String(id), { rect, back: false, override: true }));
    mutate();
    const last = collect(roots);
    last.forEach((entry, id) => {
      const prev = first.get(id);
      if (!prev) { if (opts.appearNew) appear(entry.el); return; }
      const dx = prev.rect.left - entry.rect.left;
      const dy = prev.rect.top - entry.rect.top;
      const moved = Math.abs(dx) > 1 || Math.abs(dy) > 1;
      if (moved) fly(entry.el, dx, dy, !!prev.override);
      else if (prev.override) appear(entry.el);
      if (prev.back && !entry.back) reveal(entry.el);
    });
  }

  function deal(container, options) {
    if (reducedMotion() || !container) return;
    const limit = (options && options.limit) || 48;
    const cards = [...container.querySelectorAll('.pc-card')];
    cards.forEach((el, index) => {
      el.style.setProperty('--pc-i', String(Math.min(index, limit)));
      el.classList.add('pc-deal-in');
      el.addEventListener('animationend', () => { el.classList.remove('pc-deal-in'); el.style.removeProperty('--pc-i'); }, { once: true });
    });
  }

  function vanish(elements) {
    if (reducedMotion()) return;
    elements.forEach(el => el.classList.add('pc-vanish'));
  }

  /* --- Drag & Drop mit Kartenvorschau --------------------------------------
     config: {
       root, cardSelector, targetSelector,
       start(cardEl, event) -> payload | null,
       cards(payload) -> [{ rank, suit, label, id }],
       sourceElements?(payload) -> [Element],
       canDrop?(payload, targetEl) -> bool,
       drop(payload, targetEl, ghostRects: Map<id, DOMRect>) -> bool,
       cancel?(payload, hadTarget), onStart?(payload)
     } */
  function makeDraggable(config) {
    const root = config.root;
    const threshold = config.threshold || 9;
    let drag = null;
    let dragSeq = 0;
    let frame = 0;
    let suppressUntil = 0;

    function clearHover(current) {
      const target = current || drag;
      if (target && target.hover) { target.hover.classList.remove('pc-drop-hover'); target.hover = null; }
    }
    function clearLegal(current) {
      (current.legal || []).forEach(el => el.classList.remove('pc-legal'));
      current.legal = [];
    }
    function restoreSources(current) {
      (current.sources || []).forEach(el => el.classList.remove('pc-drag-source'));
    }

    function probeTarget(current, px, py) {
      const cx = Math.max(0, Math.min(window.innerWidth - 1, px));
      const cy = Math.max(0, Math.min(window.innerHeight - 1, py));
      const under = document.elementFromPoint(cx, cy);
      const target = under ? under.closest(config.targetSelector) : null;
      if (target && config.canDrop && !config.canDrop(current.payload, target)) return null;
      return target;
    }

    function findTarget(current, x, y) {
      if (current.ghost && current.lift > 0) {
        const rect = current.ghost.getBoundingClientRect();
        const lifted = probeTarget(current, rect.left + rect.width / 2, rect.top + Math.min(rect.height * 0.45, rect.width * 0.6));
        if (lifted) return lifted;
      }
      const direct = probeTarget(current, x, y);
      if (direct) return direct;
      let cardRect = null;
      if (current.ghost) {
        const rect = current.ghost.getBoundingClientRect();
        const probe = probeTarget(current, rect.left + rect.width / 2, rect.top + Math.min(rect.height * 0.45, rect.width * 0.6));
        if (probe) return probe;
        cardRect = {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: Math.min(rect.bottom, rect.top + current.rect.height)
        };
      }
      if (cardRect && current.legal && current.legal.length) {
        const cardCx = (cardRect.left + cardRect.right) / 2;
        const cardCy = (cardRect.top + cardRect.bottom) / 2;
        let best = null;
        let bestArea = 0;
        let bestDist = Infinity;
        for (const el of current.legal) {
          if (!el.isConnected) continue;
          const r = el.getBoundingClientRect();
          const pad = el.matches('[data-drop-foundation]') ? 16 : 10;
          const left = Math.max(cardRect.left, r.left - pad);
          const right = Math.min(cardRect.right, r.right + pad);
          const top = Math.max(cardRect.top, r.top - pad);
          const bottom = Math.min(cardRect.bottom, r.bottom + pad);
          if (right <= left || bottom <= top) continue;
          const area = (right - left) * (bottom - top);
          const dist = Math.hypot(cardCx - (r.left + r.right) / 2, cardCy - (r.top + r.bottom) / 2);
          if (area > bestArea || (area === bestArea && dist < bestDist)) {
            best = el;
            bestArea = area;
            bestDist = dist;
          }
        }
        if (best) return best;
      }
      if (typeof config.fallbackTarget === 'function') {
        return config.fallbackTarget(current.payload, x, y, cardRect, current.legal || []);
      }
      return null;
    }

    function returnGhost(current) {
      const ghost = current.ghost;
      if (!ghost) { restoreSources(current); return; }
      const rect = current.rect;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        ghost.remove();
        restoreSources(current);
      };
      if (reducedMotion() || !rect || !rect.width) { finish(); return; }
      ghost.classList.add('pc-ghost-return');
      ghost.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0) rotate(0deg) scale(1)`;
      ghost.addEventListener('transitionend', finish, { once: true });
      window.setTimeout(finish, 300);
    }

    function release(current) {
      if (frame) { cancelAnimationFrame(frame); frame = 0; }
      if (current.rootCaptured && root && typeof root.releasePointerCapture === 'function') {
        try {
          if (typeof root.hasPointerCapture !== 'function' || root.hasPointerCapture(current.pointerId)) {
            root.releasePointerCapture(current.pointerId);
          }
        } catch (_error) { /* optional */ }
      }
      current.rootCaptured = false;
      current.rootCaptureActive = false;
      document.body.classList.remove('pc-dragging');
      clearHover(current);
      clearLegal(current);
    }

    function finishEnd() {
      if (typeof config.onEnd === 'function') {
        try { config.onEnd(); } catch (_error) { /* optional */ }
      }
    }

    function positionGhost(current, withTilt) {
      if (!current || !current.ghost) return;
      const x = current.x - current.grabX;
      const y = current.y - current.grabY - current.lift;
      if (withTilt) {
        const velocity = current.x - current.paintX;
        current.paintX = current.x;
        current.tilt = current.tilt * .7 + Math.max(-7, Math.min(7, velocity * .35)) * .3;
      }
      current.ghost.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${current.tilt.toFixed(2)}deg) scale(1.04)`;
    }

    function abortDrag(current) {
      release(current);
      if (current.started) {
        suppressUntil = performance.now() + 350;
        if (current.ghost) returnGhost(current);
        else restoreSources(current);
        if (config.cancel) {
          try { config.cancel(current.payload, false); } catch (_error) { /* optional */ }
        }
      }
      finishEnd();
    }

    function begin() {
      if (!drag || !drag.el || !drag.el.isConnected) return false;
      try {
        drag.started = true;
        if (config.onStart) config.onStart(drag.payload);
        const cards = config.cards(drag.payload) || [];
        if (!cards.length) return false;
        const sources = config.sourceElements ? config.sourceElements(drag.payload) : [drag.el];
        drag.sources = sources;
        const baseEl = (sources && sources[0] && sources[0].isConnected) ? sources[0] : drag.el;
        const base = baseEl.getBoundingClientRect();
        if (!base || base.width <= 0 || base.height <= 0) return false;
        drag.rect = base;
        const ghost = document.createElement('div');
        ghost.className = 'pc-ghost';
        ghost.style.width = `${base.width}px`;
        let height = base.height;
        cards.forEach((card, index) => {
          const faceEl = document.createElement('div');
          faceEl.className = 'card';
          face(faceEl, card);
          let offset = 0;
          if (sources[index] && sources[index].isConnected) offset = sources[index].getBoundingClientRect().top - base.top;
          else if (index) offset = index * base.height * .32;
          faceEl.style.top = `${offset}px`;
          faceEl.style.height = `${base.height}px`;
          height = Math.max(height, offset + base.height);
          ghost.append(faceEl);
        });
        ghost.style.height = `${height}px`;
        document.body.append(ghost);
        document.body.classList.add('pc-dragging');
        drag.ghost = ghost;
        drag.grabX = drag.startX - base.left;
        drag.grabY = drag.startY - base.top;
        drag.lift = drag.pointerType === 'touch' ? Math.min(28, base.height * .3) : 0;
        positionGhost(drag, false);
        sources.forEach(el => el.classList.add('pc-drag-source'));
        drag.legal = [];
        if (config.canDrop) {
          document.querySelectorAll(config.targetSelector).forEach(el => {
            if (config.canDrop(drag.payload, el)) { el.classList.add('pc-legal'); drag.legal.push(el); }
          });
        }
        // Pointer-Capture erst beim echten Ziehbeginn und am stabilen Spielfeld-Container
        // (nicht an der flüchtigen Karten-Schaltfläche, die bei render() ersetzt wird).
        if (root && typeof root.setPointerCapture === 'function') {
          try {
            root.setPointerCapture(drag.pointerId);
            drag.rootCaptured = true;
          } catch (_error) { /* optional */ }
        }
        return true;
      } catch (_error) {
        return false;
      }
    }

    function paint() {
      frame = 0;
      if (!drag || !drag.ghost) return;
      positionGhost(drag, true);
      const target = findTarget(drag, drag.x, drag.y);
      if (target !== drag.hover) {
        clearHover(drag);
        if (target) { target.classList.add('pc-drop-hover'); drag.hover = target; }
      }
    }

    function onDown(event) {
      if (event.isPrimary === false) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      // Neuer primärer Kontakt hebt eine alte Post-Drag-Klicksperre sofort auf.
      suppressUntil = 0;
      // Selbstheilung: Kommt ein neuer primärer pointerdown an, während noch ein alter
      // drag-Zustand hängt (z. B. nach verlorenem pointerup auf Tablets), sauber aufräumen.
      if (drag) {
        const stale = drag;
        drag = null;
        abortDrag(stale);
      }
      const targetEl = event.target instanceof Element ? event.target : event.target?.parentElement;
      const el = targetEl ? targetEl.closest(config.cardSelector) : null;
      if (!el || !root.contains(el)) return;
      const payload = config.start(el, event);
      if (!payload) return;
      drag = {
        token: ++dragSeq,
        pointerId: event.pointerId,
        pointerType: event.pointerType,
        el,
        payload,
        startX: event.clientX,
        startY: event.clientY,
        x: event.clientX,
        y: event.clientY,
        paintX: event.clientX,
        tilt: 0,
        started: false,
        rootCaptured: false,
        rootCaptureActive: false,
        ghost: null,
        sources: [],
        legal: [],
        hover: null
      };
    }

    function onMove(event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      if (drag.pointerType === 'mouse' && event.isTrusted && event.buttons === 0) {
        onCancel(event);
        return;
      }
      drag.x = event.clientX;
      drag.y = event.clientY;
      if (!drag.started) {
        if (!drag.el || !drag.el.isConnected) {
          const orphan = drag;
          drag = null;
          abortDrag(orphan);
          return;
        }
        if (Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < threshold) return;
        if (!begin()) {
          const failed = drag;
          drag = null;
          abortDrag(failed);
          return;
        }
      }
      event.preventDefault();
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function onUp(event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const current = drag;
      drag = null;
      release(current);
      if (!current.started) {
        finishEnd();
        return;
      }
      event.preventDefault();
      suppressUntil = performance.now() + 350;
      current.x = event.clientX;
      current.y = event.clientY;
      positionGhost(current, false);
      let target = null;
      let ok = false;
      try {
        target = findTarget(current, event.clientX, event.clientY);
        if (target && current.ghost) {
          const ghostRects = new Map();
          current.ghost.querySelectorAll('[data-card-id]').forEach(el => ghostRects.set(el.dataset.cardId, el.getBoundingClientRect()));
          ok = !!config.drop(current.payload, target, ghostRects);
        }
      } finally {
        if (ok) {
          if (current.ghost) current.ghost.remove();
          restoreSources(current);
        } else {
          returnGhost(current);
          if (config.cancel) {
            try { config.cancel(current.payload, !!target); } catch (_error) { /* optional */ }
          }
        }
        finishEnd();
      }
    }

    function onCancel(event) {
      if (!drag || (event && event.pointerId != null && event.pointerId !== drag.pointerId)) return;
      const current = drag;
      drag = null;
      abortDrag(current);
    }

    function onTouchFinish(event) {
      if (!drag || drag.pointerType !== 'touch') return;
      if (event.touches && event.touches.length > 0) return;
      const token = drag.token;
      window.setTimeout(() => {
        if (drag && drag.token === token) {
          const dangling = drag;
          drag = null;
          abortDrag(dangling);
        }
      }, 80);
    }

    root.addEventListener('pointerdown', onDown);
    root.addEventListener('click', event => {
      if (performance.now() < suppressUntil) { event.stopPropagation(); event.preventDefault(); }
    }, true);
    // Langdruck-Kontextmenü während Touch-Haltens unterdrücken, damit kein Desktop-Rechtsklick-Zug
    // die Karte unter dem Finger entfernt; Maus-Rechtsklick (drag === null) bleibt unberührt.
    root.addEventListener('contextmenu', event => {
      if (drag && drag.pointerType !== 'mouse') {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    root.addEventListener('dragstart', event => event.preventDefault());
    root.addEventListener('gotpointercapture', event => {
      if (event.target === root && drag && event.pointerId === drag.pointerId) {
        drag.rootCaptureActive = true;
      }
    });
    root.addEventListener('lostpointercapture', event => {
      // Beim Touch-Start hält die angetippte Karte implizites Pointer-Capture.
      // Übernimmt root das Capture in begin(), bubbelt lostpointercapture der Karte hoch
      // und darf den laufenden Zug keinesfalls abbrechen!
      if (event.target !== root) return;
      if (!drag || event.pointerId !== drag.pointerId) return;
      const wasConfirmed = drag.rootCaptureActive;
      drag.rootCaptured = false;
      drag.rootCaptureActive = false;
      if (!root.isConnected || (wasConfirmed && drag.pointerType === 'mouse')) {
        onCancel(event);
      }
    });
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp, { passive: false });
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('touchend', onTouchFinish, { passive: true });
    window.addEventListener('touchcancel', onTouchFinish, { passive: true });
    window.addEventListener('blur', () => onCancel(null));
    window.addEventListener('pagehide', () => onCancel(null));
    document.addEventListener('visibilitychange', () => { if (document.hidden) onCancel(null); });

    return {
      isDragging: () => !!(drag && drag.started),
      isActive: () => !!drag,
      cancel: () => onCancel(null)
    };
  }

  /* --- Vierfarb-Deck ---------------------------------------------------------- */
  function readDeck() {
    try { return window.localStorage.getItem(DECK_KEY) === 'four' ? 'four' : 'classic'; }
    catch (_error) { return 'classic'; }
  }
  function applyDeck(value, persist) {
    const next = value === 'four' ? 'four' : 'classic';
    document.documentElement.dataset.cardDeck = next;
    document.querySelectorAll('.pc-deck-toggle').forEach(button => syncToggle(button));
    if (persist) {
      try { window.localStorage.setItem(DECK_KEY, next); } catch (_error) { /* Speicher optional */ }
    }
    try {
      window.dispatchEvent(new CustomEvent('gamecards:deckchange', { detail: { deck: next } }));
    } catch (_error) { /* optional */ }
  }
  function syncToggle(button) {
    const four = document.documentElement.dataset.cardDeck === 'four';
    button.setAttribute('aria-pressed', four ? 'true' : 'false');
    button.setAttribute('aria-label', four ? 'Vierfarbiges Kartendeck ausschalten' : 'Vierfarbiges Kartendeck einschalten');
    button.title = four ? 'Karten: vierfarbig (♦ blau, ♣ grün)' : 'Karten: klassisch rot/schwarz';
    button.querySelector('.game-sound-text').textContent = four ? 'Vierfarbig' : 'Zweifarbig';
  }
  function createDeckToggle() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'game-sound-toggle pc-deck-toggle';
    const icon = span('game-sound-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.append(span('pc-deck-red', '♥'), span('pc-deck-blue', '♦'), span('pc-deck-green', '♣'));
    button.append(icon, span('game-sound-text', ''));
    button.addEventListener('click', () => {
      applyDeck(document.documentElement.dataset.cardDeck === 'four' ? 'classic' : 'four', true);
      if (window.GameAudio) window.GameAudio.play('tap');
    });
    syncToggle(button);
    return button;
  }
  function boot() {
    const controls = document.querySelector('.game-toolbar-controls');
    if (controls && !controls.querySelector('.pc-deck-toggle')) controls.prepend(createDeckToggle());
  }
  applyDeck(readDeck(), false);
  window.addEventListener('storage', event => { if (event.key === DECK_KEY) applyDeck(event.newValue, false); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.GameCards = Object.freeze({
    face, clear, flip, deal, vanish, makeDraggable, reducedMotion,
    suitKey, suitSvg, SYMBOLS, applyDeck, readDeck
  });
})();
