import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Copy, ExternalLink, Github, Moon, PanelLeft, Search, Sun, X } from 'lucide-react';
import { DialogDemo, Workbench } from './Workbench';
import { Navigation } from './Navigation';
import { ScrollbarRule } from './ScrollbarRule';
import { isScene, pages, read, route, routes, write, type Page } from './model';
import 'pretendard/dist/web/variable/pretendardvariable.css';
import './theme.css';
import './layout.css';
import './gc-scroll.css';

const colors = [
  ['--accent', '강조'],
  ['--text', '본문'],
  ['--sub', '보조 텍스트'],
  ['--surface', '바탕'],
  ['--line', '경계선'],
  ['--gc-fill', '삭제 채움'],
  ['--gc-danger', '삭제 텍스트'],
];
const sizes = [
  ['제목', '--title', 750],
  ['소제목', '--subtitle', 700],
  ['본문', '--body', 500],
  ['메뉴', '--small', 560],
  ['설명', '--caption', 450],
] as const;

function Basics({ page, notify }: { page: Page; notify: (text: string) => void }) {
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      notify(text + ' 복사됨');
    } catch {
      notify('브라우저에서 복사를 허용해 주세요.');
    }
  }
  return (
    <>
      <div className="headline">
        <h1>{pages[page].title}</h1>
      </div>
      {page === 'color' ? (
        <>
          <p>강조와 삭제는 색상 외에도 아이콘과 문구로 구분합니다.</p>
          {colors.map(([key, name]) => {
            const hex = getComputedStyle(document.documentElement).getPropertyValue(key).trim();
            return (
              <button className="token" key={key} onClick={() => copy(hex)} title="색상 값 복사">
                <span className="swatch" style={{ background: hex }} />
                {name}
                <code>{key}</code>
                <b>{hex}</b>
                <Copy />
              </button>
            );
          })}
        </>
      ) : (
        <>
          <p>Pretendard Variable</p>
          {sizes.map(([name, size, weight]) => (
            <div className="token" key={name}>
              <span style={{ fontSize: `var(${size})`, fontWeight: weight }}>{name} 가나다 Aa 123</span>
              <b>
                {getComputedStyle(document.documentElement).getPropertyValue(size).trim()} · {weight}
              </b>
            </div>
          ))}
        </>
      )}
    </>
  );
}

const mobile = matchMedia('(max-width: 840px)');
function App() {
  const [page, setPage] = useState(route);
  const [dark, setDark] = useState(() => read('theme') === 'dark');
  const [open, setOpen] = useState(!mobile.matches);
  const [search, filter] = useState('');
  const [message, show] = useState('');
  const timeout = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const results = routes.filter((k) =>
    [k, pages[k].group, pages[k].family, pages[k].title]
      .join(' ')
      .toLowerCase()
      .replaceAll(' ', '')
      .includes(search.toLowerCase().replaceAll(' ', '')),
  );
  function notify(text: string) {
    clearTimeout(timeout.current);
    show(text);
    timeout.current = window.setTimeout(() => show(''), 2300);
  }
  function navigate() {
    filter('');
    if (mobile.matches) setOpen(false);
  }
  useEffect(() => {
    const resize = () => setOpen(!mobile.matches);
    const change = () => {
      setPage(route());
      navigate();
      window.scrollTo(0, 0);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => input.current?.focus());
      }
      if (e.key === 'Escape') {
        if (document.activeElement === input.current) {
          filter('');
          input.current?.blur();
        }
        if (mobile.matches) setOpen(false);
      }
    };
    mobile.addEventListener('change', resize);
    window.addEventListener('hashchange', change);
    window.addEventListener('keydown', key);
    return () => {
      mobile.removeEventListener('change', resize);
      window.removeEventListener('hashchange', change);
      window.removeEventListener('keydown', key);
    };
  }, []);
  useEffect(() => {
    document.title = pages[page].title + ' · Gichan Design System';
  }, [page]);
  function theme(e: React.MouseEvent) {
    const theme = dark ? 'light' : 'dark';
    function apply() {
      document.documentElement.dataset.theme = theme;
      setDark(!dark);
      write('theme', theme);
    }
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return apply();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2,
      y = rect.top + rect.height / 2;
    document.documentElement.style.setProperty('--origin', x + 'px ' + y + 'px');
    document.startViewTransition(apply);
  }

  return (
    <div className={'shell' + (open ? ' open' : '')}>
      {open && (
        <>
          <button className="shade" aria-label="메뉴 닫기" onClick={() => setOpen(false)} />
          <aside className="gc-scroll">
            <a className="brand" href="#delete/1" onClick={navigate}>
              <img src={import.meta.env.BASE_URL + 'mark.svg'} alt="" />
              <div>
                <strong>Gichan</strong>Design System
              </div>
            </a>
            <div className="search">
              <Search />
              <input
                type="search"
                ref={input}
                placeholder="찾기"
                aria-label="찾기"
                value={search}
                onChange={(e) => filter(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing && results.length) {
                    location.hash = results[0];
                    navigate();
                  }
                }}
              />
              {search ? (
                <button aria-label="검색 지우기" onClick={() => filter('')}>
                  <X />
                </button>
              ) : (
                <kbd>/</kbd>
              )}
            </div>
            <Navigation page={page} results={results} searching={!!search.trim()} navigate={navigate} />
            <a
              className="github"
              href="https://github.com/baggychani/Gichan-Design-System"
              rel="noopener noreferrer"
              target="_blank"
            >
              <Github fill="currentColor" />
              GitHub
              <ExternalLink />
            </a>
          </aside>
        </>
      )}
      <main>
        <header>
          <button aria-label="메뉴" aria-expanded={open} onClick={() => setOpen(!open)}>
            <PanelLeft />
          </button>
          <i />
          <div className="crumb">
            <span className="crumb-group">{pages[page].group}</span>
            <span className="crumb-group" aria-hidden="true">
              /
            </span>
            {pages[page].family && (
              <>
                {pages[page].family}
                <span aria-hidden="true">/</span>
              </>
            )}
            <strong>{pages[page].title}</strong>
          </div>
          <button
            className="theme"
            aria-label={dark ? '라이트 모드' : '다크 모드'}
            title={dark ? '라이트 모드' : '다크 모드'}
            onClick={theme}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </header>
        <article>
          {isScene(page) ? (
            <Workbench key={page} scene={page} notify={notify} />
          ) : page === 'layout/scrollbar' ? (
            <ScrollbarRule notify={notify} />
          ) : page === 'dialog' ? (
            <DialogDemo notify={notify} />
          ) : (
            <Basics page={page} notify={notify} />
          )}
        </article>
      </main>
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </div>
  );
}

document.documentElement.dataset.theme = read('theme') === 'dark' ? 'dark' : 'light';
createRoot(document.getElementById('root')!).render(<App />);
