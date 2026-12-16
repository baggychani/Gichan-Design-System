import { createElement, useEffect, useRef, useState } from 'react';
import { Bookmark, Check, Columns2, Copy, Download, FileText, Trash2 } from 'lucide-react';
import {
  controls,
  defaults,
  dialogExample,
  instructions,
  pages,
  rules,
  saved,
  snippet,
  write,
  type Config,
  type Scene,
} from './model';
import Stage from './Stage';

type Notify = (text: string) => void;
type InfoPage = Scene | 'dialog';

function Docs({
  page,
  tab,
  config,
  notify,
}: {
  page: InfoPage;
  tab: string;
  config: Config;
  notify: Notify;
}) {
  const code = useRef<HTMLPreElement>(null);
  if (tab === '사용 원칙')
    return (
      <ul className="rules">
        {rules[page].map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    );
  const file = page === 'dialog' ? 'gc-file-dialog.js' : 'gc-delete-button.js';
  const text =
    tab === '코드'
      ? page === 'dialog'
        ? dialogExample
        : snippet(page, config)
      : instructions(page, config);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      notify('클립보드에 복사했습니다.');
    } catch {
      window.getSelection()?.selectAllChildren(code.current!);
      notify('선택한 내용을 복사하세요.');
    }
  }
  return (
    <div className="docs">
      <div className="actions">
        <a download href={import.meta.env.BASE_URL + file}>
          <Download />
          {file}
        </a>
        <button onClick={copy}>
          <Copy />
          {tab} 복사
        </button>
      </div>
      <pre ref={code} tabIndex={0}>
        {text}
      </pre>
    </div>
  );
}

function Settings({ config, change }: { config: Config; change: (c: Config) => void }) {
  return (
    <div className="settings">
      {controls.map(({ key, label, min, max, step, unit, scale }) => {
        const value = config[key];
        function commit(el: HTMLInputElement) {
          const raw = el.valueAsNumber;
          const next = Number.isFinite(raw)
            ? Math.min(max, Math.max(min, Math.round((raw * scale) / step) * step))
            : value;
          el.value = String(next / scale);
          if (next !== value) change({ ...config, [key]: next });
        }
        return (
          <div className="setting" key={key}>
            <label htmlFor={key}>{label}</label>
            <input
              id={key}
              type="range"
              min={min}
              max={max}
              step={step}
              value={value}
              aria-valuetext={value / scale + unit}
              style={{ backgroundSize: ((value - min) / (max - min)) * 100 + '% 100%' }}
              onChange={(e) => change({ ...config, [key]: Number(e.target.value) })}
            />
            <div className="number">
              <input
                type="number"
                aria-label={label + ' (' + unit + ')'}
                min={min / scale}
                max={max / scale}
                step={step / scale}
                key={value}
                defaultValue={value / scale}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur();
                  if (e.key === 'Escape') {
                    e.currentTarget.value = String(value / scale);
                    e.currentTarget.blur();
                  }
                }}
                onBlur={(e) => commit(e.currentTarget)}
              />
              {unit}
            </div>
          </div>
        );
      })}
      <div className="setting">
        <label htmlFor="cancel">취소 방식</label>
        <select
          id="cancel"
          value={config.cancel}
          onChange={(e) => change({ ...config, cancel: e.target.value as Config['cancel'] })}
        >
          <option value="smooth">부드럽게 복귀</option>
          <option value="instant">즉시 복귀</option>
        </select>
      </div>
    </div>
  );
}

function Tabs({
  tab,
  setTab,
  dialog = false,
}: {
  tab: string;
  setTab: (t: string) => void;
  dialog?: boolean;
}) {
  return (
    <div className="tabs">
      {[...(dialog ? [] : ['동작 설정']), '사용 원칙', '코드', 'AI 지침'].map((t) => (
        <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
          {t}
        </button>
      ))}
    </div>
  );
}

export function Workbench({ scene, notify }: { scene: Scene; notify: Notify }) {
  const [configs, setConfigs] = useState(() => [saved(scene)]);
  const [active, select] = useState(0);
  const [tab, setTab] = useState('동작 설정');
  const compare = configs.length === 2;
  const config = configs[active];
  function toggle() {
    if (compare) {
      setConfigs([config]);
      select(0);
    } else {
      setConfigs([
        config,
        {
          ...config,
          duration: config.duration === 1200 ? 1800 : 1200,
          amplitude: config.amplitude === 8 ? 4 : 8,
        },
      ]);
      select(1);
    }
    setTab('동작 설정');
  }
  function save() {
    const success = write(scene, JSON.stringify(config));
    notify(
      success
        ? (compare ? (active ? 'B' : 'A') + ' 설정을' : '설정을') + ' 이 브라우저에 저장했습니다.'
        : '브라우저에 저장할 수 없습니다.',
    );
  }
  function change(next: Config) {
    setConfigs((prev) => prev.map((c, i) => (active === i ? next : c)));
  }
  return (
    <>
      <div className="headline">
        <h1>{pages[scene].title}</h1>
        <div className="actions">
          <button className="outline" aria-pressed={compare} onClick={toggle}>
            <Columns2 />
            {compare ? '비교 종료' : '비교하기'}
          </button>
          <button className="primary" onClick={save}>
            <Bookmark />
            {compare ? (active ? 'B' : 'A') + ' 설정 저장' : '설정 저장'}
          </button>
        </div>
      </div>
      <Stage configs={configs} active={active} scene={scene} select={select} />
      <Tabs tab={tab} setTab={setTab} />
      {tab === '동작 설정' ? (
        <>
          <Settings key={active} config={config} change={change} />
          <div className="restore">
            <button onClick={() => change(saved(scene))}>저장한 설정 불러오기</button>
            <button onClick={() => change(defaults)}>기본값으로</button>
          </div>
        </>
      ) : (
        <Docs page={scene} tab={tab} config={config} notify={notify} />
      )}
    </>
  );
}

export function DialogDemo({ notify }: { notify: Notify }) {
  const [tab, setTab] = useState('사용 원칙');
  const [removed, setRemoved] = useState(false);
  const dialog = useRef<HTMLElement & { open: (file: string) => void }>(null);
  useEffect(() => {
    const el = dialog.current!;
    const done = () => setRemoved(true);
    el.addEventListener('gc-confirm', done);
    return () => el.removeEventListener('gc-confirm', done);
  }, []);
  return (
    <>
      <div className="headline">
        <h1>삭제 확인창</h1>
      </div>
      <div className="stage">
        <div className="canvas grid">
          {removed ? (
            <div className="file">
              <Check />
              휴지통으로 이동했습니다.<button onClick={() => setRemoved(false)}>되돌리기</button>
            </div>
          ) : (
            <div className="file">
              <FileText />
              증빙자료.pdf
              <button aria-label="파일 삭제" onClick={() => dialog.current?.open('증빙자료.pdf')}>
                <Trash2 />
              </button>
            </div>
          )}
          {createElement('gc-file-dialog', { ref: dialog })}
        </div>
      </div>
      <Tabs tab={tab} setTab={setTab} dialog />
      <Docs page="dialog" tab={tab} config={defaults} notify={notify} />
    </>
  );
}
