export function renderTimelineTable(container, events, initialView = "") {
  const units = [...new Map(events.map((event) => [event.unitCode, event.unit])).entries()];
  const state = {
    teacher: "all",
    activeOnly: true,
    search: "",
    units: new Set(units.map(([code]) => code)),
  };

  container.innerHTML = `
    <section class="panel stack">
      <div class="status-line">
        <span class="pill success">성유경 T ${events.length}개 항목</span>
        <span class="pill">검증 JSON 원본 사용</span>
        <span class="pill">날짜 표기는 dateDisplay 그대로 표시</span>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="learningTeacher">선생님</label>
          <select id="learningTeacher" data-teacher>
            <option value="all">전체</option>
            <option value="성유경 T">성유경 T</option>
            <option value="용수범 T">용수범 T</option>
          </select>
        </div>
        <div class="field">
          <label for="learningActive">출제 상태</label>
          <select id="learningActive" data-active>
            <option value="active">출제용만 보기</option>
            <option value="all">참고·비활성 포함</option>
          </select>
        </div>
        <div class="field">
          <label for="learningSearch">검색</label>
          <input id="learningSearch" type="search" placeholder="날짜 또는 사건명" data-search />
        </div>
      </div>
      <div class="small-stack">
        <div class="status-line">
          <strong>소단원/범위</strong>
          <button type="button" class="ghost-button" data-select-all>전체 선택</button>
          <button type="button" class="ghost-button" data-clear-units>선택 해제</button>
          <span class="pill" data-unit-count></span>
        </div>
        <div class="checkbox-grid" data-unit-list></div>
      </div>
      <div data-learning-extra></div>
      <div class="status-line">
        <span class="pill" data-result-count></span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>날짜</th>
              <th>사건</th>
              <th>선생님 범위</th>
              <th>소단원</th>
              <th>출처</th>
              <th>출제 상태</th>
            </tr>
          </thead>
          <tbody data-table-body></tbody>
        </table>
      </div>
    </section>
  `;

  const unitList = container.querySelector("[data-unit-list]");
  units.forEach(([code, label]) => {
    const id = `unit-${code.replace(/[^\w가-힣]/g, "-")}`;
    const option = document.createElement("label");
    option.className = "option-card";
    option.innerHTML = `
      <span><input id="${id}" type="checkbox" value="${code}" checked />${label}</span>
      <span class="soft">${events.filter((event) => event.unitCode === code).length}개 항목</span>
    `;
    option.querySelector("input").addEventListener("change", (event) => {
      if (event.target.checked) state.units.add(code);
      else state.units.delete(code);
      draw();
    });
    unitList.append(option);
  });

  container.querySelector("[data-teacher]").addEventListener("change", (event) => {
    state.teacher = event.target.value;
    draw();
  });
  container.querySelector("[data-active]").addEventListener("change", (event) => {
    state.activeOnly = event.target.value === "active";
    draw();
  });
  container.querySelector("[data-search]").addEventListener("input", (event) => {
    state.search = event.target.value.trim();
    draw();
  });
  container.querySelector("[data-select-all]").addEventListener("click", () => {
    state.units = new Set(units.map(([code]) => code));
    unitList.querySelectorAll("input").forEach((input) => (input.checked = true));
    draw();
  });
  container.querySelector("[data-clear-units]").addEventListener("click", () => {
    state.units.clear();
    unitList.querySelectorAll("input").forEach((input) => (input.checked = false));
    draw();
  });

  const extra = container.querySelector("[data-learning-extra]");
  if (initialView === "teacher") {
    extra.innerHTML = `<div class="alert">성유경 T 데이터는 선택 가능하며, 용수범 T는 검증된 사건 연표 데이터 준비 중입니다.</div>`;
  }
  if (initialView === "materials") {
    extra.innerHTML = `<div class="alert">현재 학습 자료실은 검증된 연표 JSON과 사료 JSON을 기준으로 구성되어 있습니다. 원본 PDF는 배포 파일에 포함하지 않습니다.</div>`;
  }

  draw();

  function draw() {
    const query = state.search.replace(/\s+/g, "").toLowerCase();
    const filtered = events.filter((event) => {
      if (state.teacher !== "all" && event.teacher !== state.teacher) return false;
      if (state.activeOnly && event.active === false) return false;
      if (!state.units.has(event.unitCode)) return false;
      if (!query) return true;
      return `${event.dateDisplay}${event.eventName}`.replace(/\s+/g, "").toLowerCase().includes(query);
    });

    container.querySelector("[data-unit-count]").textContent = `${state.units.size}개 범위 선택`;
    container.querySelector("[data-result-count]").textContent = `${filtered.length}개 표시`;

    const body = container.querySelector("[data-table-body]");
    body.innerHTML = filtered
      .map(
        (event) => `
          <tr>
            <td><strong>${escapeHtml(event.dateDisplay)}</strong></td>
            <td class="event-cell">${escapeHtml(event.eventName)}</td>
            <td>${escapeHtml(event.teacher)}</td>
            <td>${escapeHtml(event.unit)}</td>
            <td>${escapeHtml(event.sourceLabel)}</td>
            <td>${event.active ? '<span class="pill success">출제용</span>' : '<span class="pill warning">참고/비활성</span>'}</td>
          </tr>
        `
      )
      .join("");

    if (!filtered.length) {
      body.innerHTML = `<tr><td colspan="6">조건에 맞는 항목이 없습니다.</td></tr>`;
    }
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

