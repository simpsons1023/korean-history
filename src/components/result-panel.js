export function resultSummary(results) {
  const total = results.length;
  const correct = results.filter((item) => item.isCorrect).length;
  const wrong = total - correct;
  const rate = total ? Math.round((correct / total) * 100) : 0;
  return { total, correct, wrong, rate };
}

export function renderResultList(results) {
  if (!results.length) return `<p class="muted">문제 결과가 없습니다.</p>`;
  return `
    <div class="stack">
      ${results
        .map(
          (item, index) => `
            <article class="card small-stack">
              <div class="status-line">
                <strong>${index + 1}. ${item.typeLabel}</strong>
                ${item.isCorrect ? '<span class="pill success">정답</span>' : '<span class="pill danger">복습 필요</span>'}
              </div>
              <p class="muted">${item.summary}</p>
            </article>
          `
        )
        .join("")}
    </div>
  `;
}
