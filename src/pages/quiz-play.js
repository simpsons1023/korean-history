import { showConfirmDialog } from "../components/confirm-dialog.js";
import { renderQuestionShell } from "../components/quiz-card.js";
import { addSolvedQuestionId, removeWrongQuestionId, saveWrongQuestion } from "../storage.js";
import { escapeHtml } from "../quiz/answer-utils.js";
import { gradeQuestion } from "../quiz/quiz-engine.js";
import { QUESTION_TYPES } from "../quiz/question-factory.js";

export function renderQuizPlay(container, { quiz, finishQuiz, navigate }) {
  if (!quiz || !quiz.questions?.length) {
    container.innerHTML = `
      <section class="panel stack">
        <h1 class="page-title">진행 중인 문제가 없습니다.</h1>
        <button type="button" class="button" data-go-setup>문제 설정으로 이동</button>
      </section>
    `;
    container.querySelector("[data-go-setup]").addEventListener("click", () => navigate("quiz-setup"));
    return;
  }

  const question = quiz.questions[quiz.currentIndex];
  renderQuestionShell(container, quiz, question, renderQuestionBody(question));
  bindQuestionControls(container, question);

  const form = container.querySelector("[data-question-form]");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const answer = collectAnswer(form, question);
    const result = gradeQuestion(question, answer);
    quiz.answers[quiz.currentIndex] = result;

    if (!quiz.reviewMode) addSolvedQuestionId(question.id);
    if (result.shouldReview) saveWrongQuestion(question);
    else removeWrongQuestionId(question.id);

    renderAnsweredState(container, quiz, result, finishQuiz, navigate);
  });

  container.querySelector("[data-back]").addEventListener("click", () => confirmBack(navigate, quiz.mode));
  window.onkeydown = (event) => {
    if (event.key === "Escape") confirmBack(navigate, quiz.mode);
  };
}

function renderAnsweredState(container, quiz, result, finishQuiz, navigate) {
  const isLast = quiz.currentIndex >= quiz.questions.length - 1;
  const progress = Math.round(((quiz.currentIndex + 1) / quiz.questions.length) * 100);
  container.innerHTML = `
    <section class="panel stack">
      <div class="status-line">
        <span class="pill">${quiz.currentIndex + 1} / ${quiz.questions.length}</span>
        <span class="pill">${result.typeLabel}</span>
        ${result.isCorrect ? '<span class="pill success">정답</span>' : '<span class="pill warning">복습 필요</span>'}
      </div>
      <div class="progress-shell"><div class="progress-bar" style="width: ${progress}%"></div></div>
      ${result.detailHtml}
      <div class="inline-actions">
        <button type="button" class="button" data-next>${isLast ? "결과 확인" : "다음 문제"}</button>
        <button type="button" class="ghost-button" data-back>뒤로가기</button>
      </div>
    </section>
  `;

  container.querySelector("[data-next]").addEventListener("click", () => {
    if (isLast) {
      finishQuiz();
      return;
    }
    quiz.currentIndex += 1;
    renderQuizPlay(container, { quiz, finishQuiz, navigate });
  });
  container.querySelector("[data-back]").addEventListener("click", () => confirmBack(navigate, quiz.mode));
}

async function confirmBack(navigate, mode) {
  const ok = await showConfirmDialog("뒤로가기를 하면 현재 문제 풀이 기록이 삭제됩니다.");
  if (ok) navigate(mode === "source" ? "source-quiz-setup" : "quiz-setup");
}

function renderQuestionBody(question) {
  switch (question.kind) {
    case QUESTION_TYPES.EVENT_TO_DATE:
      return `
        <p class="question-text">${escapeHtml(question.event.eventName)}</p>
        <div class="field">
          <label for="dateAnswer">날짜 입력</label>
          <input id="dateAnswer" name="date" autocomplete="off" placeholder="예: 1894년 또는 1894년 3월" required />
        </div>
      `;
    case QUESTION_TYPES.DATE_TO_EVENT:
      return `
        <p class="question-text">${escapeHtml(question.event.dateDisplay)}에 해당하는 사건을 고르세요.</p>
        <div class="choice-list">
          ${question.choices.map((choice) => `
            <label class="choice-option">
              <input type="radio" name="choice" value="${choice.id}" required />
              <span>${escapeHtml(choice.eventName)}</span>
            </label>
          `).join("")}
        </div>
      `;
    case QUESTION_TYPES.ORDER_EVENTS:
      return `
        <p class="question-text">다음 사건을 시간순으로 배열하세요.</p>
        <ol class="order-list" data-order-list>
          ${question.items.map((item) => `
            <li class="order-item" data-id="${item.id}">
              <span class="order-label">${escapeHtml(item.eventName)}</span>
              <span class="inline-actions">
                <button type="button" class="tiny-button" data-move="up" aria-label="위로">↑</button>
                <button type="button" class="tiny-button" data-move="down" aria-label="아래로">↓</button>
              </span>
            </li>
          `).join("")}
        </ol>
      `;
    case QUESTION_TYPES.FIX_WRONG_DATE:
      return `
        <p class="question-text">다음 문장 중 날짜가 잘못된 문장을 고르고, 올바른 날짜를 입력하세요.</p>
        <div class="statement-list">
          ${question.sentences.map((item, index) => `
            <label class="statement-option">
              <input type="radio" name="statement" value="${item.key}" required />
              <span>${index + 1}. ${escapeHtml(item.event.eventName)}은/는 ${escapeHtml(item.displayedDate)}에 일어났다.</span>
            </label>
          `).join("")}
        </div>
        <div class="field">
          <label for="correctDate">올바른 날짜 입력</label>
          <input id="correctDate" name="date" autocomplete="off" required />
        </div>
      `;
    case QUESTION_TYPES.SOURCE_TO_EVENT_DATE:
      return renderSourceBody(question);
    default:
      return `<div class="error-box">알 수 없는 문제 유형입니다.</div>`;
  }
}

function renderSourceBody(question) {
  const precision = question.source.precision;
  const dateInput = precision === "month"
    ? `
      <div class="field-row">
        <div class="field">
          <label for="sourceYear">연도 입력</label>
          <input id="sourceYear" name="year" inputmode="numeric" autocomplete="off" required />
        </div>
        <div class="field">
          <label for="sourceMonth">월 입력</label>
          <input id="sourceMonth" name="month" inputmode="numeric" autocomplete="off" required />
        </div>
      </div>
    `
    : `
      <div class="field">
        <label for="sourceDate">${precision === "year" ? "연도 입력" : "연도·시기 입력"}</label>
        <input id="sourceDate" name="date" autocomplete="off" required />
      </div>
    `;

  return `
    <p class="question-text">다음 사료가 가리키는 관련 사건명과 연도·월·시기를 입력하세요.</p>
    <div class="source-box">${escapeHtml(question.excerpt)}</div>
    <div class="field">
      <label for="sourceEventName">관련 사건명 입력</label>
      <input id="sourceEventName" name="eventName" autocomplete="off" required />
    </div>
    ${dateInput}
  `;
}

function bindQuestionControls(container, question) {
  if (question.kind !== QUESTION_TYPES.ORDER_EVENTS) return;
  container.querySelectorAll("[data-move]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.closest(".order-item");
      if (button.dataset.move === "up" && item.previousElementSibling) {
        item.parentElement.insertBefore(item, item.previousElementSibling);
      }
      if (button.dataset.move === "down" && item.nextElementSibling) {
        item.parentElement.insertBefore(item.nextElementSibling, item);
      }
    });
  });
}

function collectAnswer(form, question) {
  const data = new FormData(form);
  if (question.kind === QUESTION_TYPES.ORDER_EVENTS) {
    return {
      order: [...form.querySelectorAll("[data-order-list] .order-item")].map((item) => item.dataset.id),
    };
  }
  if (question.kind === QUESTION_TYPES.SOURCE_TO_EVENT_DATE) {
    return {
      eventName: data.get("eventName") || "",
      date: data.get("date") || "",
      dateSplit: {
        year: data.get("year") || "",
        month: data.get("month") || "",
      },
    };
  }
  return {
    date: data.get("date") || "",
    choice: data.get("choice") || "",
    statement: data.get("statement") || "",
  };
}

