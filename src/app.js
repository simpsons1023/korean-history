import { renderTopNav } from "./components/top-nav.js";
import { showDeviceSelectModal } from "./components/device-select-modal.js";
import { applyDeviceModeToBody, clearDeviceMode, currentDeviceMode } from "./device-mode.js";
import { loadDatasets } from "./data-loader.js";
import { navigate, onRouteChange, parseRoute } from "./router.js";
import { addQuizHistory } from "./storage.js";
import { createQuizResult, historyEntryFromResult } from "./quiz/quiz-engine.js";
import { renderHome } from "./pages/home.js";
import { renderLearning } from "./pages/learning.js";
import { renderQuizSetup } from "./pages/quiz-setup.js";
import { renderSourceQuizSetup } from "./pages/source-quiz-setup.js";
import { renderQuizPlay } from "./pages/quiz-play.js";
import { renderQuizResult } from "./pages/quiz-result.js";
import { renderGames } from "./pages/games.js";
import { renderSupport } from "./pages/support.js";
import { renderHistory } from "./pages/history.js";
import { renderDuplicateSettings } from "./pages/duplicate.js";
import { renderWrongReview } from "./pages/wrong-review.js";

const appState = {
  data: null,
  activeQuiz: null,
  lastResult: null,
};

const root = document.querySelector("#app");

init();

async function init() {
  applyDeviceModeToBody();
  root.innerHTML = `
    <header class="site-header" data-header></header>
    <main class="page-shell" data-page>
      <section class="panel">데이터를 불러오는 중입니다.</section>
    </main>
  `;

  try {
    appState.data = await loadDatasets();
  } catch (error) {
    renderFatalError(error);
    return;
  }

  renderNavigation();
  renderRoute(parseRoute());
  onRouteChange(renderRoute);

  if (!currentDeviceMode()) {
    showDeviceSelectModal(() => renderNavigation());
  }
}

function renderNavigation() {
  renderTopNav(root.querySelector("[data-header]"), {
    navigate,
    getDeviceMode: currentDeviceMode,
  });
}

function renderRoute(route) {
  window.onkeydown = null;
  const page = root.querySelector("[data-page]");
  page.innerHTML = "";

  const context = {
    data: appState.data,
    route,
    navigate,
    startQuiz,
    finishQuiz,
    startReview,
    resetDevice,
  };

  switch (route.path) {
    case "home":
      renderHome(page, context);
      break;
    case "learning":
      renderLearning(page, context);
      break;
    case "quiz-setup":
      renderQuizSetup(page, context);
      break;
    case "source-quiz-setup":
      renderSourceQuizSetup(page, context);
      break;
    case "quiz-play":
      renderQuizPlay(page, { ...context, quiz: appState.activeQuiz });
      break;
    case "quiz-result":
      renderQuizResult(page, { ...context, result: appState.lastResult });
      break;
    case "games":
      renderGames(page, context);
      break;
    case "support":
      renderSupport(page, context);
      break;
    case "history":
      renderHistory(page, context);
      break;
    case "duplicate":
      renderDuplicateSettings(page, context);
      break;
    case "wrong-review":
      renderWrongReview(page, context);
      break;
    default:
      navigate("home");
  }
}

function startQuiz(quiz) {
  appState.activeQuiz = quiz;
  navigate("quiz-play");
}

function finishQuiz() {
  const result = createQuizResult(appState.activeQuiz);
  appState.lastResult = result;
  appState.activeQuiz = null;
  addQuizHistory(historyEntryFromResult(result));
  navigate("quiz-result");
}

function startReview(questions) {
  if (!questions?.length) return;
  appState.activeQuiz = {
    mode: "review",
    setup: {
      teacher: "성유경 T",
      units: [],
      types: ["오답 복습"],
      count: String(questions.length),
    },
    questions,
    currentIndex: 0,
    answers: [],
    reviewMode: true,
  };
  navigate("quiz-play");
}

function resetDevice() {
  clearDeviceMode();
  renderNavigation();
  showDeviceSelectModal(() => renderNavigation());
}

function renderFatalError(error) {
  root.innerHTML = `
    <main class="page-shell">
      <section class="error-box stack">
        <h1 class="page-title">데이터 로딩 실패</h1>
        <p>${error.message}</p>
      </section>
    </main>
  `;
}
