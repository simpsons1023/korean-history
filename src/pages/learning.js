import { renderTimelineTable } from "../components/timeline-table.js";

export function renderLearning(container, { data, route }) {
  container.innerHTML = `
    <section class="stack">
      <div>
        <h1 class="page-title">학습</h1>
        <p class="muted">연표 데이터의 날짜와 사건명은 원본 JSON 값을 그대로 표시합니다.</p>
      </div>
      <div data-table-host></div>
    </section>
  `;
  renderTimelineTable(container.querySelector("[data-table-host]"), data.events, route.params.get("view") || "");
}

