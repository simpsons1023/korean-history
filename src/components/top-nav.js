const NAV = [
  {
    label: "학습",
    path: "learning",
    items: [
      { label: "연도별 사건 표", path: "learning" },
      { label: "선생님별 학습 범위", path: "learning", params: { view: "teacher" } },
      { label: "소단원별 사건 보기", path: "learning", params: { view: "unit" } },
      { label: "학습 자료실", path: "learning", params: { view: "materials" } },
    ],
  },
  {
    label: "문제",
    path: "quiz-setup",
    items: [
      { label: "일반 사건·연도 문제", path: "quiz-setup" },
      { label: "사료 문제", path: "source-quiz-setup" },
      { label: "오답 복습", path: "wrong-review" },
      { label: "풀이 기록", path: "history" },
      { label: "중복 출제 설정", path: "duplicate" },
    ],
  },
  {
    label: "게임",
    path: "games",
    items: [
      { label: "타임 어택", path: "games", params: { game: "time-attack" } },
      { label: "퀴즈 쇼", path: "games", params: { game: "quiz-show" } },
      { label: "오븐", path: "games", params: { game: "oven" } },
      { label: "해양구조 SOS", path: "games", params: { game: "sos" } },
    ],
  },
  {
    label: "도움말 및 지원",
    path: "support",
    items: [
      { label: "이용 방법", path: "support", params: { section: "usage" } },
      { label: "문제 유형 설명", path: "support", params: { section: "types" } },
      { label: "기기 설정 다시 선택", path: "support", params: { section: "device" } },
      { label: "피드백 등록", path: "support", params: { section: "feedback" } },
      { label: "오류 제보", path: "support", params: { section: "bug" } },
    ],
  },
];

export function renderTopNav(container, { navigate, getDeviceMode }) {
  if (container._topNavDocumentHandler) {
    document.removeEventListener("click", container._topNavDocumentHandler);
  }

  container.innerHTML = `
    <nav class="top-nav" aria-label="상단 메뉴">
      <button type="button" class="brand-button" data-home>
        <span class="brand-mark">史</span>
        <span>한국사 날짜 퀴즈</span>
      </button>
      <ul class="nav-list"></ul>
    </nav>
  `;

  container.querySelector("[data-home]").addEventListener("click", () => navigate("home"));
  const list = container.querySelector(".nav-list");
  const mode = getDeviceMode();

  NAV.forEach((category) => {
    const li = document.createElement("li");
    li.className = "nav-category";
    li.innerHTML = `
      <button type="button" class="nav-trigger">${category.label}</button>
      <div class="nav-dropdown"></div>
    `;

    const trigger = li.querySelector(".nav-trigger");
    const dropdown = li.querySelector(".nav-dropdown");

    category.items.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "nav-item";
      button.textContent = item.label;
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        closeAll(list);
        navigate(item.path, item.params);
      });
      dropdown.append(button);
    });

    if (mode === "pc") {
      li.addEventListener("mouseenter", () => {
        closeAll(list);
        li.classList.add("is-open");
      });
      li.addEventListener("mouseleave", () => li.classList.remove("is-open"));
      trigger.addEventListener("click", () => navigate(category.path));
    } else {
      trigger.addEventListener("click", (event) => {
        event.stopPropagation();
        if (li.classList.contains("is-open")) {
          closeAll(list);
          navigate(category.path);
          return;
        }
        closeAll(list);
        li.classList.add("is-open");
      });
    }

    list.append(li);
  });

  container._topNavDocumentHandler = (event) => {
    if (!container.contains(event.target)) {
      closeAll(list);
    }
  };
  document.addEventListener("click", container._topNavDocumentHandler);
}

function closeAll(list) {
  list.querySelectorAll(".nav-category").forEach((item) => item.classList.remove("is-open"));
}
