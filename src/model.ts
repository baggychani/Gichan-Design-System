import { Droplet, MessageSquare, Trash2, Type, Waves } from 'lucide-react';

export const pages = {
  delete: { group: '컴포넌트', title: '삭제 버튼', Icon: Trash2 },
  dialog: { group: '컴포넌트', title: '삭제 확인창', Icon: MessageSquare },
  fill: { group: '모션', title: '물결 채우기', Icon: Waves },
  color: { group: '기본 원칙', title: '색상', Icon: Droplet },
  type: { group: '기본 원칙', title: '타이포그래피', Icon: Type },
};
export type Page = keyof typeof pages;
export type Scene = 'delete' | 'fill';
export const routes = Object.keys(pages) as Page[];
export function route(): Page {
  return routes.find((k) => k === location.hash.slice(1)) ?? 'delete';
}

export type Config = {
  duration: number;
  amplitude: number;
  period: number;
  cancel: 'smooth' | 'instant';
};
export const defaults: Config = { duration: 1500, amplitude: 4, period: 650, cancel: 'smooth' };
export const controls = [
  { key: 'duration', label: '누르는 시간', min: 500, max: 3000, step: 100, unit: '초', scale: 1000 },
  { key: 'amplitude', label: '물결 높이', min: 0, max: 16, step: 1, unit: 'px', scale: 1 },
  { key: 'period', label: '물결 주기', min: 200, max: 1600, step: 50, unit: 'ms', scale: 1 },
] as const;

export function read(key: string) {
  try {
    return localStorage.getItem('gds:v1:' + key);
  } catch {
    return null;
  }
}
export function write(key: string, value: string) {
  try {
    localStorage.setItem('gds:v1:' + key, value);
    return true;
  } catch {
    return false;
  }
}
export function saved(scene: Scene): Config {
  try {
    const c = JSON.parse(read(scene) || 'null');
    if (
      (c?.cancel === 'smooth' || c?.cancel === 'instant') &&
      controls.every(
        ({ key, min, max, step }) =>
          typeof c[key] === 'number' && c[key] >= min && c[key] <= max && c[key] % step === 0,
      )
    ) {
      return { duration: c.duration, amplitude: c.amplitude, period: c.period, cancel: c.cancel };
    }
  } catch {
    /* Ignore corrupted local preferences. */
  }
  return { ...defaults };
}

export function snippet(scene: Scene, c: Config) {
  return `<script defer src="./gc-delete-button.js"></script>
<gc-delete-button${scene === 'fill' ? ' motion-only' : ''} duration="${c.duration}" amplitude="${c.amplitude}"
  period="${c.period}" cancel="${c.cancel}"></gc-delete-button>

<script>
  const control = document.querySelector('gc-delete-button')
  control.addEventListener('gc-confirm', () => {
    // ${scene === 'fill' ? '채움 완료' : '항목 삭제'} 동작을 여기에 연결하세요.
  })
</script>`;
}
export const dialogExample = `<script defer src="./gc-file-dialog.js"></script>
<button type="button" id="remove">파일 삭제</button>
<gc-file-dialog></gc-file-dialog>
<script>
  const dialog = document.querySelector('gc-file-dialog')
  document.querySelector('#remove').onclick = () => dialog.open('증빙자료.pdf')
  dialog.addEventListener('gc-confirm', event => {
    // event.detail.name에 해당하는 파일을 휴지통으로 이동합니다.
  })
</script>`;
export const rules = {
  delete: [
    '지원서나 자격·스펙처럼 독립적인 항목을 삭제할 때 사용합니다.',
    '개별 첨부파일은 파일명을 보여 주는 삭제 확인창을 사용합니다.',
    '누르는 동안 버튼을 벗어나거나 손을 떼면 취소합니다. Esc와 포커스 이탈도 취소로 처리합니다.',
    'Enter 또는 Space를 길게 눌러 실행합니다. 길게 누르기 어려운 사용자에게는 확인창 경로도 제공하세요.',
  ],
  fill: [
    '진행 방향은 왼쪽에서 오른쪽입니다. 물결 높이는 경계의 진폭이고 주기는 한 번 출렁이는 시간입니다.',
    '진행률과 물결의 움직임을 분리합니다. 동작 줄이기 환경에서는 경계를 직선으로 바꿉니다.',
  ],
  dialog: [
    '개별 첨부파일의 삭제를 확인할 때 사용합니다. 확인창에 파일명을 표시합니다.',
    '취소 버튼에 먼저 초점을 둡니다. Esc로 취소할 수 있고 바깥 클릭으로 닫히지 않습니다.',
    '휴지통으로 이동하는 작업에만 이 문구를 사용합니다.',
  ],
};
export function instructions(page: Scene | 'dialog', c: Config) {
  const summary =
    page === 'dialog'
      ? 'gc-file-dialog.js를 불러와 open(파일명)으로 연다.'
      : `gc-delete-button.js를 불러와 ${page === 'fill' ? 'motion-only 속성을 적용한다.' : '기본 삭제 모드를 사용한다.'}
- 누르는 시간 ${c.duration}ms
- 물결 높이 ${c.amplitude}px, 주기 ${c.period}ms
- 취소 시 ${c.cancel === 'smooth' ? '220ms 동안 부드럽게 복귀' : '즉시 복귀'}`;
  return `# Gichan Design System · ${pages[page].title}

${summary}

${rules[page].map((r) => '- ' + r).join('\n')}
- gc-confirm 이벤트에서만 실제 작업을 한 번 실행한다.
- 색상 외에 아이콘이나 텍스트로 상태를 구분한다.

${page === 'dialog' ? dialogExample : snippet(page, c)}`;
}
