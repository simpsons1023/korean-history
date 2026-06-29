export function renderQuestionShell(container, quiz, question, bodyHtml) {
  const current = quiz.currentIndex + 1;
  const total = quiz.questions.length;
  const progress = Math.round(((current - 1) / total) * 100);

  container.innerHTML = `
    <section class="panel stack">
      <div class="status-line">
        <span class="pill">${current} / ${total}</span>
        <span class="pill">${question.typeLabel}</span>
      </div>
      <div class="progress-shell" aria-label="진행률">
        <div class="progress-bar" style="width: ${progress}%"></div>
      </div>
      <form class="stack" data-question-form>
        ${bodyHtml}
        <div class="inline-actions">
          <button type="submit" class="button">제출</button>
          <button type="button" class="ghost-button" data-back>뒤로가기</button>
        </div>
      </form>
    </section>
  `;
}

