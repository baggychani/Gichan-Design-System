// Usage: document.querySelector('gc-file-dialog').open(fileName)
if (!customElements.get('gc-file-dialog')) {
  customElements.define(
    'gc-file-dialog',
    class extends HTMLElement {
      constructor() {
        super();
        const root = this.attachShadow({ mode: 'open' });
        root.innerHTML = `<style>
        dialog {background:var(--gc-surface,#fff);color:var(--gc-text,#171923);
          border:1px solid var(--gc-line,#d5daea);font:inherit;width:min(350px,75vw);
          padding:26px;border-radius:16px;box-shadow:0 16px 80px #11193627}
        dialog::backdrop {background:#0d143859}
        h3 {margin:0;font-size:20px} p {line-height:1.6;overflow-wrap:anywhere}
        form {display:flex;gap:10px;justify-content:end;margin-top:24px}
        button {font:inherit;font-weight:600;border-radius:8px;cursor:pointer;
          background:transparent;color:inherit;padding:9px 17px;border:1px solid var(--gc-line,#c5cce0)}
        button:focus-visible {outline:2px solid var(--gc-focus,#385aff);outline-offset:3px}
        button[value=delete]{background:#c71c32;color:white;border-color:transparent}
      </style>
      <dialog aria-labelledby="title" aria-describedby="question">
        <h3 id="title">첨부파일 삭제</h3>
        <p id="question"><strong></strong> 파일을 휴지통으로 옮길까요?</p>
        <form method="dialog"><button autofocus value="cancel">취소</button><button value="delete">삭제</button></form>
      </dialog>`;
        this.dialog = root.querySelector('dialog');
        this.dialog.onclose = () =>
          this.dispatchEvent(
            new CustomEvent(this.dialog.returnValue === 'delete' ? 'gc-confirm' : 'gc-cancel', {
              detail: { name: this.dialog.querySelector('strong').textContent },
              bubbles: true,
            }),
          );
      }
      open(name) {
        if (this.dialog.open) return;
        this.dialog.querySelector('strong').textContent = name;
        this.dialog.returnValue = 'cancel';
        this.dialog.showModal();
      }
    },
  );
}
