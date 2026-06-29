import { renderResultList } from "../components/result-panel.js";

export function renderQuizResult(container, { result, startReview, navigate }) {
  if (!result) {
    container.innerHTML = `
      <section class="panel stack">
        <h1 class="page-title">표시할 결과가 없습니다.</h1>
        <button type="button" class="button" data-setup>문제 설정으로 이동</button>
      </section>
    `;
    container.querySelector("[data-setup]").addEventListener("click", () => navigate("quiz-setup"));
    return;
  }

  const { summary } = result;
  container.innerHTML = `
    <section class="stack">
      <div>
        <h1 class="page-title">결과 확인</h1>
      </div>
      <section class="panel stack">
        <div class="summary-grid">
          <article class="card"><span class="muted">총 문제 수</span><strong class="summary-number">${summary.total}</strong></article>
          <article class="card"><span class="muted">맞힌 문제 수</span><strong class="summary-number">${summary.correct}</strong></article>
          <article class="card"><span class="muted">틀린 문제 수</span><strong class="summary-number">${summary.wrong}</strong></article>
          <article class="card"><span class="muted">정답률</span><strong class="summary-number">${summary.rate}%</strong></article>
        </div>
        <div class="inline-actions">
          <button type="button" class="button" data-review ${result.reviewQuestions.length ? "" : "disabled"}>틀린 문제만 다시 풀기</button>
          <button type="button" class="ghost-button" data-setup>문제 설정으로 돌아가기</button>
          <button type="button" class="ghost-button" data-learning>학습 표로 이동</button>
        </div>
      </section>
      <section class="panel stack">
        <h2 class="section-title">문제별 결과</h2>
        ${renderResultList(result.results)}
      </section>
    </section>
  `;

  container.querySelector("[data-review]").addEventListener("click", () => startReview(result.reviewQuestions));
  container.querySelector("[data-setup]").addEventListener("click", () => navigate(result.mode === "source" ? "source-quiz-setup" : "quiz-setup"));
  container.querySelector("[data-learning]").addEventListener("click", () => navigate("learning"));
}
