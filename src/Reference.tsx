import { useRef } from 'react';
import { Copy, Download } from 'lucide-react';

export function Tabs({
  tab,
  setTab,
  settings = true,
}: {
  tab: string;
  setTab: (t: string) => void;
  settings?: boolean;
}) {
  return (
    <div className="tabs">
      {[...(settings ? ['동작 설정'] : []), '사용 원칙', '코드', 'AI 지침'].map((t) => (
        <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
          {t}
        </button>
      ))}
    </div>
  );
}

export function Reference({
  tab,
  file,
  href,
  text,
  notify,
}: {
  tab: string;
  file: string;
  href?: string;
  text: string;
  notify: (text: string) => void;
}) {
  const code = useRef<HTMLPreElement>(null);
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
        <a download={file} href={href ?? import.meta.env.BASE_URL + file}>
          <Download />
          {file}
        </a>
        <button onClick={copy}>
          <Copy />
          {tab} 복사
        </button>
      </div>
      <pre className="gc-scroll" ref={code} tabIndex={0}>
        {text}
      </pre>
    </div>
  );
}
