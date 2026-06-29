import { getUnitOptions } from "../data-loader.js";
import { getSolvedQuestionIds } from "../storage.js";
import { createGeneralQuestionPool, pickQuestionSet, QUESTION_TYPES } from "../quiz/question-factory.js";

const TYPE_DESCRIPTIONS = [
  {
    value: QUESTION_TYPES.EVENT_TO_DATE,
    title: "사건 → 날짜",
    desc: "사건명을 보고 데이터의 날짜 표기를 입력합니다.",
  },
  {
    value: QUESTION_TYPES.DATE_TO_EVENT,
    title: "날짜 → 사건",
    desc: "날짜를 보고 해당 사건을 5지선다에서 고릅니다.",
  },
  {
    value: QUESTION_TYPES.ORDER_EVENTS,
    title: "사건 순서 배열",
    desc: "네 사건을 시간순으로 배열합니다.",
  },
  {
    value: QUESTION_TYPES.FIX_WRONG_DATE,
    title: "연도 오류 고치기",
    desc: "날짜가 틀린 문장을 고르고 올바른 날짜를 입력합니다.",
  },
];

export function renderQuizSetup(container, { data, startQuiz }) {
  const units = getUnitOptions(data.events);
  const eventCount = data.events.length;
  container.innerHTML = `
    <section class="stack">
      <div>
        <h1 class="page-title">일반 사건·연도 문제</h1>
        <p class="muted">성유경 T 검증 연표 ${eventCount}개 항목에서만 출제합니다.</p>
      </div>
      <form class="panel stack" data-quiz-setup>
        <section class="small-stack">
          <h2 class="section-title">1. 선생님 선택</h2>
          <div class="option-grid">
            <label class="option-card">
              <span><input type="radio" name="teacher" value="성유경 T" checked />성유경 T</span>
              <span class="soft">검증 데이터 사용 가능</span>
            </label>
            <label class="option-card is-disabled">
              <span><input type="radio" name="teacher" value="용수범 T" disabled />용수범 T</span>
              <span class="soft">검증된 사건 연표 데이터 준비 중</span>
            </label>
          </div>
        </section>

        <section class="small-stack">
          <div class="status-line">
            <h2 class="section-title">2. 소단원/범위 선택</h2>
            <button type="button" class="ghost-button" data-unit-all>전체 선택</button>
            <button type="button" class="ghost-button" data-unit-clear>선택 해제</button>
            <span class="pill" data-unit-count></span>
          </div>
          <div class="checkbox-grid" data-unit-list>
            ${units.map((unit) => `
              <label class="option-card">
                <span><input type="checkbox" name="unit" value="${unit.code}" checked />${unit.label}</span>
                <span class="soft">${unit.count}개 항목</span>
              </label>
            `).join("")}
          </div>
        </section>

        <section class="small-stack">
          <h2 class="section-title">3. 문제 유형 선택</h2>
          <div class="checkbox-grid">
            ${TYPE_DESCRIPTIONS.map((type) => `
              <label class="option-card">
                <span><input type="checkbox" name="type" value="${type.value}" checked />${type.title}</span>
                <span class="soft">${type.desc}</span>
              </label>
            `).join("")}
          </div>
        </section>

        <section class="small-stack">
          <h2 class="section-title">4. 문제 수 선택</h2>
          <div class="option-grid">
            ${["5", "10", "15", "20", "all"].map((count, index) => `
              <label class="option-card">
                <span><input type="radio" name="count" value="${count}" ${index === 0 ? "checked" : ""} />${count === "all" ? "전체 가능한 문제" : `${count}문제`}</span>
              </label>
            `).join("")}
          </div>
        </section>

        <div data-setup-message></div>
        <div class="inline-actions">
          <button type="submit" class="button">문제 시작</button>
        </div>
      </form>
    </section>
  `;

  const form = container.querySelector("[data-quiz-setup]");
  const unitCount = container.querySelector("[data-unit-count]");
  const message = container.querySelector("[data-setup-message]");
  updateUnitCount();

  container.querySelector("[data-unit-all]").addEventListener("click", () => {
    form.querySelectorAll('input[name="unit"]').forEach((input) => (input.checked = true));
    updateUnitCount();
  });
  container.querySelector("[data-unit-clear]").addEventListener("click", () => {
    form.querySelectorAll('input[name="unit"]').forEach((input) => (input.checked = false));
    updateUnitCount();
  });
  form.querySelectorAll('input[name="unit"]').forEach((input) => input.addEventListener("change", updateUnitCount));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    message.innerHTML = "";
    const setup = readSetup(form);

    if (!setup.units.length) {
      message.innerHTML = `<div class="alert">소단원을 선택해주세요.</div>`;
      return;
    }
    if (!setup.types.length) {
      message.innerHTML = `<div class="alert">문제 유형을 선택해주세요.</div>`;
      return;
    }

    const pool = createGeneralQuestionPool(data.events, setup, getSolvedQuestionIds());
    if (!pool.length) {
      message.innerHTML = `<div class="alert">현재 조건에서 새롭게 풀 수 있는 문제가 없습니다.<br />중복 출제 기록을 초기화하거나 다른 범위를 선택해주세요.</div>`;
      return;
    }

    const requested = setup.count === "all" ? pool.length : Number(setup.count);
    const questions = pickQuestionSet(pool, setup.count);
    if (pool.length < requested) {
      message.innerHTML = `<div class="alert">현재 조건에서 출제 가능한 문제는 ${pool.length}개입니다. 가능한 문제 수만큼 진행합니다.</div>`;
    }

    startQuiz({
      mode: "general",
      setup,
      questions,
      currentIndex: 0,
      answers: [],
      reviewMode: false,
    });
  });

  function updateUnitCount() {
    const selected = [...form.querySelectorAll('input[name="unit"]:checked')].length;
    unitCount.textContent = `${selected}개 선택`;
  }
}

function readSetup(form) {
  return {
    teacher: "성유경 T",
    units: [...form.querySelectorAll('input[name="unit"]:checked')].map((input) => input.value),
    types: [...form.querySelectorAll('input[name="type"]:checked')].map((input) => input.value),
    count: form.querySelector('input[name="count"]:checked')?.value || "5",
  };
}
