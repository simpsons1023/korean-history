import { getWrongQuestionBank } from "../storage.js";

export function renderWrongReview(container, { startReview }) {
  const questions = getWrongQuestionBank();
  container.innerHTML = `
    <section class="stack">
      <div>
        <h1 class="page-title">오답 복습</h1>
        <p class="muted">일반 문제에서는 틀린 문항, 사료 문제에서는 유사도 90% 미만 또는 날짜 불일치 문항을 다시 풉니다.</p>
      </div>
      <section class="panel stack">
        <div class="summary-grid">
          <article class="card">
            <span class="muted">복습할 문제</span>
            <strong class="summary-number">${questions.length}</strong>
          </article>
        </div>
        <div class="inline-actions">
          <button type="button" class="button" data-start-review ${questions.length ? "" : "disabled"}>틀린 문제만 다시 풀기</button>
        </div>
      </section>
    </section>
  `;

  container.querySelector("[data-start-review]").addEventListener("click", () => startReview(questions));
}
