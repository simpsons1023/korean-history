import { showConfirmDialog } from "../components/confirm-dialog.js";
import { getSolvedQuestionIds, resetSolvedQuestionIds } from "../storage.js";

export function renderDuplicateSettings(container) {
  const solvedCount = getSolvedQuestionIds().size;
  container.innerHTML = `
    <section class="stack">
      <div>
        <h1 class="page-title">중복 출제 설정</h1>
      </div>
      <section class="panel stack">
        <div class="summary-grid">
          <article class="card">
            <span class="muted">현재까지 푼 문제 수</span>
            <strong class="summary-number">${solvedCount}</strong>
          </article>
        </div>
        <div class="inline-actions">
          <button type="button" class="danger-button" data-reset-solved>중복 방지 기록 초기화</button>
        </div>
      </section>
    </section>
  `;

  container.querySelector("[data-reset-solved]").addEventListener("click", async () => {
    const ok = await showConfirmDialog("중복 출제 기록을 초기화하면 이미 풀었던 문제가 다시 출제될 수 있습니다. 초기화하시겠습니까?");
    if (!ok) return;
    resetSolvedQuestionIds();
    renderDuplicateSettings(container);
  });
}

