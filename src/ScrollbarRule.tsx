import { useState } from 'react';
import { pages } from './model';
import { Reference, Tabs } from './Reference';
import css from './gc-scroll.css?raw';

const title = pages['layout/scrollbar'].title;
const principle = '세로 스크롤바가 생기거나 사라져도 기존 요소의 가로 위치, 너비, 줄바꿈을 유지합니다.';
const guidelines = [
  '문서에는 html에 적용합니다. 사이드바와 목록은 실제로 스크롤되는 요소에 gc-scroll 클래스를 붙입니다.',
  '스크롤바 너비를 픽셀로 가정하거나 스크롤이 생긴 뒤에 여백을 더하지 않습니다.',
  '스크롤바가 콘텐츠 위에 겹쳐 표시되는 환경에서는 별도의 여백을 만들지 않습니다.',
  '짧은 목록과 긴 목록을 오갈 때 첫 행의 양 끝과 글자 줄바꿈이 그대로인지 확인합니다.',
];
const instructions = [
  '# Gichan Design System · 레이아웃 · ' + title,
  principle,
  ...guidelines.map((rule) => '- ' + rule),
  '문서와 내부 스크롤 영역을 각각 확인합니다. 모달을 열고 닫을 때도 같은 기준을 적용합니다.',
  css,
].join('\n\n');

export function ScrollbarRule({ notify }: { notify: (text: string) => void }) {
  const [long, setLong] = useState(false);
  const [tab, setTab] = useState('사용 원칙');
  const count = long ? 24 : 3;

  return (
    <>
      <div className="headline">
        <h1>{title}</h1>
      </div>
      <p className="principle">{principle}</p>
      <div className="scroll-example">
        <div className="scroll-controls">
          <strong>파일 목록</strong>
          <button aria-controls="demo-list" onClick={() => setLong(!long)}>
            {long ? '목록 줄이기' : '목록 늘리기'}
          </button>
        </div>
        <ol id="demo-list" className="gc-scroll" aria-label="스크롤바 예시" tabIndex={0}>
          {Array.from({ length: count }, (_, i) => (
            <li key={i}>
              <span>자료 {String(i + 1).padStart(2, '0')}.pdf</span>
              <span>{(i + 1) * 128} KB</span>
            </li>
          ))}
        </ol>
      </div>
      <Tabs tab={tab} setTab={setTab} settings={false} />
      {tab === '사용 원칙' ? (
        <ul className="rules">
          {guidelines.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      ) : (
        <Reference
          tab={tab}
          file="gc-scroll.css"
          href={'data:text/css;charset=utf-8,' + encodeURIComponent(css)}
          text={tab === '코드' ? css : instructions}
          notify={notify}
        />
      )}
    </>
  );
}
