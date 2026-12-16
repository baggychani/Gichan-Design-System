# Gichan Design System

[전시장 열기](https://baggychani.github.io/Gichan-Design-System/)

여러 웹 프로젝트에서 공유하는 동작을 직접 시험하고, 실제 구현과 AI 지침을 함께 가져가는 전시장입니다. 예제에서 실행한 삭제는 화면에만 반영됩니다.

## 전시물

- [삭제 버튼](https://baggychani.github.io/Gichan-Design-System/#delete)에서 1.5초 동안 누르면 붉은 물결이 채워집니다. 누르던 손을 떼거나 영역을 벗어나면 취소됩니다. 키보드는 Space 또는 Enter를 길게 누르고 Esc로 취소합니다.
- [삭제 확인창](https://baggychani.github.io/Gichan-Design-System/#dialog)은 개별 첨부파일을 휴지통으로 옮기기 전에 이름을 확인합니다. 가상 파일로 취소와 되돌리기를 시험해 보세요.
- [물결 채우기](https://baggychani.github.io/Gichan-Design-System/#fill)에서는 아이콘과 문구 없이 진행 동작만 비교합니다.
- [색상](https://baggychani.github.io/Gichan-Design-System/#color)과 [타이포그래피](https://baggychani.github.io/Gichan-Design-System/#type) 화면에서 테마별 값을 볼 수 있습니다.

## 비교하고 가져가기

1. 재생 또는 시간 막대로 동작을 살펴봅니다. 첫 화면에서는 물결 경계를 보여 주기 위해 진행 중간 프레임을 표시합니다.
2. 비교하기를 눌러 A와 B를 선택하고 각각 동작 설정을 변경합니다. 재생을 누르면 같은 시각에 두 동작을 시작합니다.
3. 사용할 쪽을 선택하고 설정 저장을 누릅니다. 전시물별로 한 가지 설정이 현재 브라우저의 localStorage에 저장됩니다. 저장하지 않은 변경은 페이지를 떠날 때 사라집니다. 저장해도 다른 프로젝트나 GitHub의 기본값은 변경되지 않습니다.
4. 코드 탭에서 JS 파일을 내려받고 예제를 복사합니다. AI 지침 탭에서 선택한 설정과 동작 규칙을 함께 복사할 수 있습니다.

## 다른 프로젝트에 연결하기

[gc-delete-button.js](public/gc-delete-button.js)와 [gc-file-dialog.js](public/gc-file-dialog.js)는 각각 독립적으로 작동하는 Web Component입니다. 필요한 파일을 대상 프로젝트에 포함하세요. React 의존성은 전시장에만 있습니다.

```html
<script defer src="./gc-delete-button.js"></script>
<gc-delete-button duration="1500" amplitude="4" period="650" cancel="smooth"></gc-delete-button>
<script>
  const element = document.querySelector('gc-delete-button')
  element.addEventListener('gc-confirm', () => {
    // 실제 작업은 사용하는 프로젝트가 연결합니다.
  })
</script>
```

길게 누르기는 한 번의 입력에 한 번만 gc-confirm을 발생시킵니다. 실제 저장소 변경, 처리 중 중복 요청 방지, 실패 복구는 대상 앱이 담당합니다. 처리 중에는 버튼의 disabled 속성을 설정할 수 있습니다. 미리보기용 preview(진행률, 경과시간)는 확인 이벤트를 발행하지 않습니다. 길게 누르기 어려운 사용자를 위해 명시적인 확인창 경로도 제공하세요.

## 로컬 실행과 배포

Node.js 24에서 `npm ci` 후 `npm run dev`를 실행하고 [로컬 전시장](http://127.0.0.1:5174)을 엽니다. `npm run build`는 TypeScript를 검사하고 dist에 정적 사이트를 생성합니다. `npm run preview`로 [빌드 결과](http://127.0.0.1:4174)를 확인합니다.

main에 푸시하면 GitHub Actions에서 빌드와 Pages 배포를 실행합니다. 글꼴은 [Pretendard Variable](public/Pretendard-LICENSE.txt)을 사용합니다.
