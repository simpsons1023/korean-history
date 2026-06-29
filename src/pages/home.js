export function renderHome(container, { navigate, data }) {
  const eventCount = data?.events?.length ?? 0;
  container.innerHTML = `
    <section class="home-hero">
      <div class="stack">
        <h1>한국사 사건 & 연도 맞추기 프로그램에 오신 것을 환영합니다!</h1>
        <p>성유경 T 검증 연표와 사료 데이터만 사용해 학습 표, 일반 문제, 사료 문제를 풀 수 있습니다.</p>
      </div>
      <div class="quick-grid">
        <button type="button" class="card clickable-card" data-go="learning">
          <strong>연도별 사건 표</strong>
          <p class="muted">${eventCount}개 사건을 날짜순으로 확인</p>
        </button>
        <button type="button" class="card clickable-card" data-go="quiz-setup">
          <strong>일반 사건·연도 문제</strong>
          <p class="muted">사건, 날짜, 순서, 오류 고치기</p>
        </button>
        <button type="button" class="card clickable-card" data-go="source-quiz-setup">
          <strong>사료 문제</strong>
          <p class="muted">36개 사료로 사건명과 날짜 복습</p>
        </button>
      </div>
    </section>
  `;

  container.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => navigate(button.dataset.go));
  });
}
