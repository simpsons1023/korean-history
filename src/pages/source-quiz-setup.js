import { getSolvedQuestionIds } from "../storage.js";
import { createSourceQuestionPool, pickQuestionSet } from "../quiz/question-factory.js";

export function renderSourceQuizSetup(container, { data, startQuiz }) {
  container.innerHTML = `
    <section class="stack">
      <div>
        <h1 class="page-title">사료 문제</h1>
        <p class="muted">성유경 T 사료 36개 항목만 사용합니다.</p>
      </div>
      <form class="panel stack" data-source-setup>
        <section class="small-stack">
          <h2 class="section-title">선생님</h2>
          <div class="option-grid">
            <label class="option-card">
              <span><input type="radio" checked disabled />성유경 T</span>
              <span class="soft">사료 데이터 사용 가능</span>
            </label>
          </div>
        </section>

        <section class="small-stack">
          <h2 class="section-title">문제 수</h2>
          <div class="option-grid">
            ${["5", "10", "15", "20", "all"].map((count, index) => `
              <label class="option-card">
                <span><input type="radio" name="count" value="${count}" ${index === 0 ? "checked" : ""} />${count === "all" ? "전체 가능한 문제" : `${count}문제`}</span>
              </label>
            `).join("")}
          </div>
        </section>

        <section class="small-stack">
          <h2 class="section-title">사료 제시 방식</h2>
          <div class="option-grid">
            <label class="option-card">
              <span><input type="radio" name="displayMode" value="auto" checked />자동(부분 또는 전체)</span>
            </label>
            <label class="option-card">
              <span><input type="radio" name="displayMode" value="excerpt" />부분만</span>
            </label>
            <label class="option-card">
              <span><input type="radio" name="displayMode" value="full" />전체만</span>
            </label>
          </div>
        </section>

        <div data-setup-message></div>
        <div class="inline-actions">
          <button type="submit" class="button">사료 문제 시작</button>
        </div>
      </form>
    </section>
  `;

  const form = container.querySelector("[data-source-setup]");
  const message = container.querySelector("[data-setup-message]");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    message.innerHTML = "";
    const setup = {
      teacher: "성유경 T",
      count: form.querySelector('input[name="count"]:checked')?.value || "5",
      displayMode: form.querySelector('input[name="displayMode"]:checked')?.value || "auto",
    };

    const pool = createSourceQuestionPool(data.sources, setup, getSolvedQuestionIds());
    if (!pool.length) {
      message.innerHTML = `<div class="alert">현재 조건에서 새롭게 풀 수 있는 사료 문제가 없습니다.<br />중복 출제 기록을 초기화하거나 오답 복습을 이용해주세요.</div>`;
      return;
    }

    const requested = setup.count === "all" ? pool.length : Number(setup.count);
    const questions = pickQuestionSet(pool, setup.count);
    if (pool.length < requested) {
      message.innerHTML = `<div class="alert">현재 조건에서 출제 가능한 문제는 ${pool.length}개입니다. 가능한 문제 수만큼 진행합니다.</div>`;
    }

    startQuiz({
      mode: "source",
      setup,
      questions,
      currentIndex: 0,
      answers: [],
      reviewMode: false,
    });
  });
}
