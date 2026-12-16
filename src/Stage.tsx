import { createElement, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Grid2X2, Maximize, Minimize, Pause, Play, RotateCcw } from 'lucide-react';
import { attributes, type Config, type Scene } from './model';

type DemoButton = HTMLElement & {
  preview: (p: number, elapsed: number, variation: number) => void;
  reset: () => void;
};
type Mode = 'idle' | 'playing' | 'held' | 'complete' | 'cancelled';
type Props = { scene: Scene; configs: Config[]; active: number; select: (n: number) => void };
export default function Stage({ scene, configs, active, select }: Props) {
  const [grid, toggleGrid] = useState(true);
  const [large, expand] = useState(false);
  const [mode, setMode] = useState<Mode>('idle');
  const [actor, setActor] = useState(0);
  const canvas = useRef<HTMLDivElement>(null);
  const timeline = useRef<HTMLInputElement>(null);
  const time = useRef<HTMLOutputElement>(null);
  const clock = useRef(0);
  const variation = useRef(0);
  const frame = useRef(0);
  const comparing = configs.length > 1;
  const total = Math.max(...configs.map((c) => c.duration));
  // The shredder starts as an intact sheet. Its cutter only appears in motion.
  const poster =
    scene === 'delete/4'
      ? Math.min(...configs.map((c) => c.duration)) * 0.64
      : total * (scene === 'delete/2' ? 0.64 : scene === 'delete/3' ? 0 : 0.44);
  const stop = () => cancelAnimationFrame(frame.current);

  function draw(t: number, skip = -1) {
    clock.current = Math.min(total, Math.max(0, t));
    const ms = clock.current;
    const slider = timeline.current!;
    slider.value = String(ms);
    slider.style.setProperty('--progress', (ms / total) * 100 + '%');
    slider.setAttribute('aria-valuetext', (ms / 1000).toFixed(2) + '초');
    time.current!.value = (ms / 1000).toFixed(1) + 's';
    canvas.current!.querySelectorAll<DemoButton>('gc-delete-button').forEach((el, i) => {
      if (i !== skip) el.preview(Math.min(1, ms / configs[i].duration), ms, variation.current);
    });
  }

  useLayoutEffect(() => {
    const elements = canvas.current!.querySelectorAll<DemoButton>('gc-delete-button');
    const life = new AbortController();
    const opt = { signal: life.signal };
    elements.forEach((el, i) => {
      el.addEventListener(
        'gc-start',
        (e) => {
          stop();
          // A and B share the same fall pattern, even when one is pressed directly.
          variation.current = (e as CustomEvent).detail.variation ?? 0;
          elements.forEach((other) => {
            if (other !== el) other.reset();
          });
          setMode('held');
          setActor(i);
          draw(0, i);
        },
        opt,
      );
      el.addEventListener(
        'gc-progress',
        (e) => {
          draw((e as CustomEvent).detail.progress * configs[i].duration, i);
        },
        opt,
      );
      el.addEventListener('gc-confirm', () => setMode('complete'), opt);
      el.addEventListener('gc-cancel', () => setMode('cancelled'), opt);
    });
    setMode('idle');
    draw(poster);
    return () => {
      stop();
      life.abort();
      elements.forEach((el) => el.reset());
    };
  }, [configs, scene, total, poster]);

  useEffect(() => {
    if (!large) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') expand(false);
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [large]);

  function seek(ms: number) {
    stop();
    canvas.current!.querySelectorAll<DemoButton>('gc-delete-button').forEach((el) => el.reset());
    setMode('idle');
    draw(ms);
  }
  function play() {
    if (mode === 'playing') {
      stop();
      setMode('idle');
      return;
    }
    seek(clock.current >= total || mode !== 'idle' || clock.current === poster ? 0 : clock.current);
    if (scene === 'delete/3' && clock.current === 0) variation.current = Math.random();
    const from = performance.now() - clock.current;
    setMode('playing');
    function tick(now: number) {
      draw(now - from);
      if (clock.current < total) frame.current = requestAnimationFrame(tick);
      else setMode('idle');
    }
    frame.current = requestAnimationFrame(tick);
  }
  return (
    <div className={'stage' + (large ? ' expanded gc-scroll' : '')}>
      <div ref={canvas} className={'canvas' + (grid ? ' grid' : '') + (comparing ? ' comparing' : '')}>
        <div className="tools">
          <button
            aria-label={large ? '축소' : '확대'}
            title={large ? '축소 (Esc)' : '확대'}
            onClick={() => expand(!large)}
          >
            {large ? <Minimize /> : <Maximize />}
          </button>
          <button
            aria-label="격자"
            title="격자 표시"
            aria-pressed={grid}
            onClick={() => toggleGrid(!grid)}
          >
            <Grid2X2 />
          </button>
        </div>
        {configs.map((c, i) => (
          <div key={i} className="sample">
            {comparing && (
              <button className="pick" aria-pressed={active === i} onClick={() => select(i)}>
                {i ? 'B' : 'A'} · {c.duration / 1000}초{active === i ? ' 편집 중' : ' 편집'}
              </button>
            )}
            {createElement('gc-delete-button', attributes(scene, c))}
            <div className="hint" role="status">
              {i === actor && mode === 'complete'
                ? scene === 'fill'
                  ? '✓ 채우기 완료'
                  : '✓ 삭제 동작 완료 · 데모'
                : i === actor && mode === 'cancelled'
                  ? '취소되었습니다'
                  : mode === 'playing'
                    ? '미리보기 재생 중'
                    : c.duration / 1000 + '초 동안 눌러 보세요'}
            </div>
          </div>
        ))}
      </div>
      <div className="transport">
        <button className="play" onClick={play}>
          {mode === 'playing' ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
          {mode === 'playing' ? '정지' : '재생'}
        </button>
        <i />
        <output ref={time} aria-live="off" />
        <input
          aria-label="재생 위치"
          ref={timeline}
          type="range"
          min="0"
          max={total}
          step="1"
          onInput={(e) => seek(+e.currentTarget.value)}
        />
        <span>{(total / 1000).toFixed(1)}s</span>
        <i />
        <button title="처음으로" aria-label="처음으로" onClick={() => seek(0)}>
          <RotateCcw />
        </button>
      </div>
    </div>
  );
}
