import { getQuizHistory } from "../storage.js";

export function renderHistory(container) {
  const history = getQuizHistory();
  container.innerHTML = `
    <section class="stack">
      <div>
        <h1 class="page-title">풀이 기록</h1>
        <p class="muted">최근 풀이 기록은 이 브라우저의 localStorage에 저장됩니다.</p>
      </div>
      <section class="panel stack">
        ${history.length ? renderHistoryList(history) : '<p class="muted">아직 저장된 풀이 기록이 없습니다.</p>'}
      </section>
    </section>
  `;
}

function renderHistoryList(history) {
  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>날짜</th>
            <th>선생님</th>
            <th>범위</th>
            <th>유형</th>
            <th>문제 수</th>
            <th>정답</th>
            <th>정답률</th>
          </tr>
        </thead>
        <tbody>
          ${history.map((item) => `
            <tr>
              <td>${item.date}</td>
              <td>${item.teacher}</td>
              <td>${item.units}</td>
              <td>${item.types}</td>
              <td>${item.count}</td>
              <td>${item.correct}</td>
              <td>${item.rate}%</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

