export function renderSupport(container, { resetDevice }) {
  container.innerHTML = `
    <section class="stack">
      <div>
        <h1 class="page-title">도움말 및 지원</h1>
      </div>

      <section class="panel stack" id="usage">
        <h2 class="section-title">이용 방법</h2>
        <ul class="small-stack muted">
          <li>처음 접속하면 기기 유형을 선택합니다.</li>
          <li>학습 카테고리에서 연도별 사건 표를 볼 수 있습니다.</li>
          <li>문제 카테고리에서 범위, 문제 유형, 문제 수를 선택해 풀 수 있습니다.</li>
          <li>한 번 푼 문제는 일반 문제 풀이에 다시 나오지 않습니다.</li>
          <li>문제 풀이 도중 뒤로가기를 하면 현재 풀이 기록이 삭제될 수 있습니다.</li>
        </ul>
      </section>

      <section class="panel stack" id="types">
        <h2 class="section-title">문제 유형 설명</h2>
        <div class="card-grid">
          <article class="card"><strong>사건 → 날짜</strong><p class="muted">사건명을 보고 JSON의 dateDisplay 값을 맞힙니다.</p></article>
          <article class="card"><strong>날짜 → 사건</strong><p class="muted">날짜를 보고 해당 사건을 선택합니다.</p></article>
          <article class="card"><strong>사건 순서 배열</strong><p class="muted">네 사건을 시간순으로 배열합니다.</p></article>
          <article class="card"><strong>연도 오류 고치기</strong><p class="muted">틀린 날짜 문장을 고르고 올바른 날짜를 입력합니다.</p></article>
          <article class="card"><strong>사료 문제</strong><p class="muted">사료가 가리키는 관련 사건명과 연도·월·시기를 입력합니다.</p></article>
        </div>
      </section>

      <section class="panel stack" id="device">
        <h2 class="section-title">기기 설정 다시 선택</h2>
        <p class="muted">현재 저장된 기기 설정을 지우고 선택 표지를 다시 띄웁니다.</p>
        <div><button type="button" class="button" data-reset-device>기기 설정 다시 선택</button></div>
      </section>

      <section class="panel stack" id="feedback">
        <h2 class="section-title">피드백 등록</h2>
        <p class="muted">피드백 등록 기능은 추후 Google Forms와 연결할 예정입니다.</p>
        <button type="button" class="ghost-button" disabled>Google Forms 링크 준비 중</button>
      </section>

      <section class="panel stack" id="bug">
        <h2 class="section-title">오류 제보</h2>
        <p class="muted">오류 제보 기능은 추후 Google Forms와 연결할 예정입니다.</p>
        <button type="button" class="ghost-button" disabled>Google Forms 링크 준비 중</button>
      </section>
    </section>
  `;

  container.querySelector("[data-reset-device]").addEventListener("click", resetDevice);
}

