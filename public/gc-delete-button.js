// Standalone Web Component. Loading this file never grants it access to application data.
(() => {
  if (customElements.get('gc-delete-button')) return;
  const mark = `<svg width="1.2em" height="1.2em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3 6h18M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/>
  </svg>`;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  class DeleteButton extends HTMLElement {
    static observedAttributes = ['disabled', 'duration', 'amplitude', 'period', 'cancel', 'motion-only'];
    #key = null;
    #frame = 0;
    #value = 0;
    #start = 0;
    #button;
    #liquid;
    #output;
    #options;
    #life;

    constructor() {
      super();
      const root = this.attachShadow({ mode: 'open' });
      const label = `<span>${mark}삭제</span>`;
      root.innerHTML = `<style>
        :host { display:inline-block; font:inherit; vertical-align:middle; }
        button {
          background:var(--gc-surface,white); color:var(--gc-danger,#ba1424);
          border:var(--gc-edge,1.5px) solid var(--gc-fill,#ed3645); border-radius:var(--gc-radius,9px);
          cursor:pointer; display:grid; position:relative; overflow:hidden; width:100%; height:100%;
          padding:0; min-height:2.7em; min-width:6em; font:inherit; font-weight:750;
          user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; touch-action:none;
          -webkit-tap-highlight-color:transparent;
        }
        button:focus-visible {outline:3px solid var(--gc-focus,#305bff);outline-offset:5px}
        button:disabled {opacity:.5;cursor:default}
        span,div {display:flex;align-items:center;justify-content:center;gap:.35em;pointer-events:none;}
        div {position:absolute;inset:-1px;background:var(--gc-fill,#ed3645);color:white;clip-path:inset(0 100% 0 0)}
        output {position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
        :host([motion-only]) button {border-color:var(--gc-accent,#214bff);color:var(--gc-accent,#214bff)}
        :host([motion-only]) div {background:var(--gc-accent,#214bff)}
        :host([motion-only]) span {display:none}
        @media(forced-colors:active){div{forced-color-adjust:none;background:Highlight;color:HighlightText}}
      </style><button type="button" aria-describedby="help">${label}<div aria-hidden="true">${label}</div></button>
      <output id="help"></output>`;
      const b = (this.#button = root.querySelector('button'));
      this.#liquid = root.querySelector('div');
      this.#output = root.querySelector('output');
      b.oncontextmenu = (e) => e.preventDefault();
      b.onpointerdown = (e) => {
        if (!e.isPrimary || e.button !== 0 || this.#key !== null) return;
        b.setPointerCapture(e.pointerId);
        this.#begin(e.pointerId);
      };
      b.onpointermove = (e) => {
        if (this.#key !== e.pointerId) return;
        const r = b.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          this.#cancel();
      };
      b.onpointerup =
        b.onpointercancel =
        b.onlostpointercapture =
          (e) => {
            if (e.pointerId === this.#key) this.#cancel();
          };
      b.onkeydown = (e) => {
        if (e.key !== ' ' && e.key !== 'Enter') return;
        e.preventDefault();
        if (!e.repeat && this.#key === null) this.#begin(e.key);
      };
      b.onkeyup = (e) => {
        if (this.#key === e.key) this.#cancel();
      };
      b.onblur = () => this.#cancel();
    }

    connectedCallback() {
      this.attributeChangedCallback();
      const { signal } = (this.#life = new AbortController());
      window.addEventListener('blur', () => this.#cancel(), { signal });
      window.addEventListener(
        'keydown',
        (e) => {
          if (e.key === 'Escape') this.#cancel();
        },
        { signal },
      );
      document.addEventListener(
        'visibilitychange',
        () => {
          if (document.hidden) this.#cancel();
        },
        { signal },
      );
    }

    disconnectedCallback() {
      this.#life?.abort();
      this.reset();
    }

    attributeChangedCallback() {
      const read = (key, fallback, low, high) => {
        const raw = this.getAttribute(key);
        return raw?.trim() && Number.isFinite(+raw) ? clamp(+raw, low, high) : fallback;
      };
      this.#options = {
        duration: read('duration', 1500, 500, 3000),
        amplitude: read('amplitude', 4, 0, 16),
        period: read('period', 650, 200, 1600),
      };
      this.#button.disabled = this.hasAttribute('disabled');
      this.#button.setAttribute('aria-label', this.hasAttribute('motion-only') ? '물결 채우기' : '삭제');
      this.reset();
    }

    reset() {
      cancelAnimationFrame(this.#frame);
      this.#key = null;
      this.preview(0);
      this.#output.value = this.#options.duration / 1000 + '초 동안 누르세요. Esc로 취소할 수 있습니다.';
    }

    // Preview only paints. Neither playback nor seeking can fire gc-confirm.
    preview(progress, elapsed = progress * this.#options.duration) {
      if (this.#key !== null) return;
      cancelAnimationFrame(this.#frame);
      this.#paint(clamp(progress, 0, 1), elapsed);
    }

    #paint(value, time) {
      this.#value = value;
      const { amplitude, period } = this.#options;
      const height = reduced.matches ? 0 : amplitude * Math.min(1, value * 10, (1 - value) * 10);
      if (height === 0) {
        this.#liquid.style.clipPath = 'inset(0 ' + (1 - value) * 100 + '% 0 0)';
        return;
      }
      const points = ['0 0'];
      for (let i = 0; i <= 40; i++) {
        const angle = ((i / 40) * 1.28 - time / period) * 2 * Math.PI;
        const delta = (Math.sin(angle) + 0.15 * Math.sin(angle * 2 + 1)) * height;
        points.push(`calc(${value * 100}% + ${delta.toFixed(2)}px) ${i * 2.5}%`);
      }
      this.#liquid.style.clipPath = 'polygon(' + points.join(',') + ',0 100%)';
    }

    #emit(name) {
      this.dispatchEvent(new CustomEvent(name, { bubbles: true, detail: { progress: this.#value } }));
    }

    #begin(key) {
      if (this.#button.disabled) return;
      cancelAnimationFrame(this.#frame);
      this.#key = key;
      this.#start = performance.now();
      this.#output.value = '';
      this.#paint(0, 0);
      this.#emit('gc-start');
      const tick = (now) => {
        if (this.#key !== key || !this.isConnected) return;
        const elapsed = Math.max(0, now - this.#start);
        this.#paint(Math.min(1, elapsed / this.#options.duration), elapsed);
        this.#emit('gc-progress');
        if (this.#key !== key) return;
        if (this.#value < 1) {
          this.#frame = requestAnimationFrame(tick);
        } else {
          this.#key = null;
          this.#output.value = '길게 누르기 완료';
          this.#emit('gc-confirm');
        }
      };
      this.#frame = requestAnimationFrame(tick);
    }

    #cancel() {
      if (this.#key === null) return;
      cancelAnimationFrame(this.#frame);
      this.#key = null;
      this.#output.value = '취소되었습니다.';
      const from = this.#value;
      const start = performance.now();
      const duration = reduced.matches || this.getAttribute('cancel') === 'instant' ? 0 : 220;
      const drain = (now) => {
        const t = duration ? clamp((now - start) / duration, 0, 1) : 1;
        this.#paint(from * (1 - t) ** 2, now - this.#start);
        this.#emit('gc-progress');
        if (t < 1) this.#frame = requestAnimationFrame(drain);
        else this.#emit('gc-cancel');
      };
      drain(start);
    }
  }
  customElements.define('gc-delete-button', DeleteButton);
})();
