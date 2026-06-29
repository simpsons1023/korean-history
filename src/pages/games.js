import { showToast } from "../modal.js";

const GAMES = ["타임 어택", "퀴즈 쇼", "오븐", "해양구조 SOS"];

export function renderGames(container) {
  container.innerHTML = `
    <section class="stack">
      <div>
        <h1 class="page-title">게임</h1>
        <p class="muted">게임 기능은 추후 업데이트 예정입니다.</p>
      </div>
      <div class="card-grid">
        ${GAMES.map((game) => `
          <button type="button" class="card clickable-card" data-game="${game}">
            <strong>${game}</strong>
            <p class="muted">추후 업데이트 예정</p>
          </button>
        `).join("")}
      </div>
    </section>
  `;

  container.querySelectorAll("[data-game]").forEach((button) => {
    button.addEventListener("click", () => showToast("이 게임은 추후 업데이트 예정입니다."));
  });
}

