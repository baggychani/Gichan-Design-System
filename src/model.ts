import { Droplet, MessageSquare, PanelTop, Trash2, Type, Waves } from 'lucide-react';

export const pages = {
  'delete/1': { group: '컴포넌트', family: '삭제 버튼', title: '삭제 버튼 1 · 물결', Icon: Trash2 },
  'delete/2': { group: '컴포넌트', family: '삭제 버튼', title: '삭제 버튼 2 · 실밥 풀기', Icon: Trash2 },
  'delete/3': { group: '컴포넌트', family: '삭제 버튼', title: '삭제 버튼 3 · 자가 파쇄', Icon: Trash2 },
  'delete/4': {
    group: '컴포넌트',
    family: '삭제 버튼',
    title: '삭제 버튼 4 · 마지막 한 올',
    Icon: Trash2,
  },
  dialog: { group: '컴포넌트', family: '', title: '삭제 확인창', Icon: MessageSquare },
  fill: { group: '모션', family: '', title: '물결 채우기', Icon: Waves },
  'layout/scrollbar': {
    group: '기본 원칙',
    family: '레이아웃',
    title: '스크롤바 공간 확보',
    Icon: PanelTop,
  },
  color: { group: '기본 원칙', family: '', title: '색상', Icon: Droplet },
  type: { group: '기본 원칙', family: '', title: '타이포그래피', Icon: Type },
};
export type Page = keyof typeof pages;
export type Scene = Extract<Page, `delete/${number}` | 'fill'>;
export function isScene(page: Page): page is Scene {
  return page.startsWith('delete/') || page === 'fill';
}
export const routes = Object.keys(pages) as Page[];
export function route(): Page {
  const hash = location.hash.slice(1);
  // 이전 전시장의 #delete 링크도 첫 번째 디자인으로 연결한다.
  if (hash === 'delete') return 'delete/1';
  return routes.find((k) => k === hash) ?? 'delete/1';
}

export type Config = {
  duration: number;
  amplitude: number;
  period: number;
  slack: number;
  strips: number;
  strands: number;
  tint: 'on' | 'off';
  cancel: 'smooth' | 'instant';
};
export const defaults: Config = {
  duration: 1500,
  amplitude: 4,
  period: 650,
  cancel: 'smooth',
  slack: 10,
  strips: 14,
  strands: 5,
  tint: 'on',
};
const duration = {
  key: 'duration',
  label: '누르는 시간',
  min: 500,
  max: 3000,
  step: 100,
  unit: '초',
  scale: 1000,
} as const;
const wave = [
  duration,
  { key: 'amplitude', label: '물결 높이', min: 0, max: 16, step: 1, unit: 'px', scale: 1 },
  { key: 'period', label: '물결 주기', min: 200, max: 1600, step: 50, unit: 'ms', scale: 1 },
] as const;
export const scenes = {
  'delete/1': { variant: '', controls: wave },
  'delete/2': {
    variant: 'unravel',
    controls: [
      duration,
      { key: 'slack', label: '실의 늘어짐', min: 0, max: 16, step: 1, unit: 'px', scale: 1 },
    ],
  },
  'delete/3': {
    variant: 'shred',
    controls: [
      duration,
      { key: 'strips', label: '파쇄 조각', min: 6, max: 22, step: 1, unit: '개', scale: 1 },
    ],
  },
  'delete/4': {
    variant: 'last-thread',
    controls: [
      { ...duration, min: 3000, max: 6000 },
      { key: 'strands', label: '실 가닥', min: 3, max: 9, step: 2, unit: '개', scale: 1 },
    ],
  },
  fill: { variant: '', controls: wave },
} as const;

export function sceneDefaults(scene: Scene): Config {
  return { ...defaults, duration: scene === 'delete/4' ? 4500 : defaults.duration };
}

export function attributes(scene: Scene, config: Config) {
  const { variant, controls } = scenes[scene];
  return {
    ...(variant ? { variant } : {}),
    ...(scene === 'fill' ? { 'motion-only': '' } : {}),
    ...Object.fromEntries(controls.map(({ key }) => [key, config[key]])),
    ...(variant === 'last-thread' ? { tint: config.tint } : {}),
    cancel: config.cancel,
  };
}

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
  const initial = sceneDefaults(scene);
  try {
    const c = JSON.parse(read(scene) ?? (scene === 'delete/1' ? read('delete') : null) ?? 'null');
    if (c?.cancel === 'smooth' || c?.cancel === 'instant') {
      const result: Config = { ...initial, cancel: c.cancel };
      if (scene === 'delete/4' && c.tint === 'off') result.tint = 'off';
      for (const { key, min, max, step } of scenes[scene].controls) {
        const n = c[key];
        // Keep the strand count and cancellation preference from the shorter prototype.
        if (scene === 'delete/4' && key === 'duration' && Number.isFinite(n) && n < min) continue;
        if (!Number.isFinite(n) || n < min || n > max || (n - min) % step !== 0) return initial;
        result[key] = n;
      }
      return result;
    }
  } catch {
    /* Ignore corrupted local preferences. */
  }
  return initial;
}

export function snippet(scene: Scene, c: Config) {
  const attrs = Object.entries(attributes(scene, c))
    .map(([key, value]) => (value === '' ? key : `${key}="${value}"`))
    .join(' ');
  return `<script defer src="./gc-delete-button.js"></script>
<gc-delete-button ${attrs}></gc-delete-button>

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
const deleteRules = [
  '지원서나 자격·스펙처럼 독립적인 항목을 삭제할 때 사용합니다.',
  '개별 첨부파일은 파일명을 보여 주는 삭제 확인창을 사용합니다.',
  '누르는 동안 버튼을 벗어나거나 손을 떼면 취소합니다. Esc와 포커스 이탈도 취소로 처리합니다.',
  'Enter 또는 Space를 길게 눌러 실행합니다. 길게 누르기 어려운 사용자에게는 확인창 경로도 제공하세요.',
];
export const rules = {
  'delete/1': deleteRules,
  'delete/2': [
    '테두리가 시계 방향으로 풀리면서 휴지통 안으로 들어갑니다. 취소하면 실이 테두리를 다시 잇습니다.',
    ...deleteRules,
  ],
  'delete/3': [
    '누르면 파쇄선이 나타나고 종이가 아래부터 잘려 휘어지며 떨어집니다. 취소하면 조각이 다시 맞춰지고 선이 사라집니다.',
    ...deleteRules,
  ],
  'delete/4': [
    '최소 3초 동안 누릅니다. 바깥쪽부터 실이 끊어지고 안쪽으로 갈수록 더 오래 버팁니다.',
    '한 올만 남으면 팽팽하게 당겨진 채 몇 차례 힘을 받습니다. 끊어지기 전에 손을 떼면 취소합니다.',
    '마지막 실이 끊어지는 순간 확정하고 양쪽 조각이 튕긴 뒤 멈춥니다.',
    ...deleteRules,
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
      : `gc-delete-button.js를 불러와 아래 설정을 적용한다.
${scenes[page].controls.map(({ label, key, unit, scale }) => `- ${label} ${c[key] / scale}${unit}`).join('\n')}${page === 'delete/4' ? '\n- 색상 변화 ' + (c.tint === 'on' ? '힘이 실릴수록 점점 붉게' : '처음 색상 유지') : ''}
- 취소 시 ${c.cancel === 'smooth' ? (scenes[page].variant ? '420ms 동안 되감기' : '220ms 동안 부드럽게 복귀') : '즉시 복귀'}
- 동작 줄이기 환경에서는 직선으로 진행률을 표시한다.`;
  return `# Gichan Design System · ${pages[page].title}

${summary}

${rules[page].map((r) => '- ' + r).join('\n')}
- gc-confirm 이벤트에서만 실제 작업을 한 번 실행한다.
- 색상 외에 아이콘이나 텍스트로 상태를 구분한다.

${page === 'dialog' ? dialogExample : snippet(page, c)}`;
}
