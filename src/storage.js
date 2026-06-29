export const STORAGE_KEYS = {
  SOLVED_QUESTION_IDS: "historyQuiz.solvedQuestionIds",
  WRONG_QUESTION_IDS: "historyQuiz.wrongQuestionIds",
  WRONG_QUESTION_BANK: "historyQuiz.wrongQuestionBank",
  QUIZ_HISTORY: "historyQuiz.quizHistory",
  DEVICE_MODE: "deviceMode",
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getArray(key) {
  const value = readJson(key, []);
  return Array.isArray(value) ? value : [];
}

export function getSolvedQuestionIds() {
  return new Set(getArray(STORAGE_KEYS.SOLVED_QUESTION_IDS));
}

export function getWrongQuestionIds() {
  return new Set(getArray(STORAGE_KEYS.WRONG_QUESTION_IDS));
}

export function addSolvedQuestionId(id) {
  const ids = getSolvedQuestionIds();
  ids.add(id);
  writeJson(STORAGE_KEYS.SOLVED_QUESTION_IDS, [...ids]);
}

export function saveWrongQuestion(question) {
  const ids = getWrongQuestionIds();
  ids.add(question.id);
  writeJson(STORAGE_KEYS.WRONG_QUESTION_IDS, [...ids]);

  const bank = readJson(STORAGE_KEYS.WRONG_QUESTION_BANK, {});
  bank[question.id] = question;
  writeJson(STORAGE_KEYS.WRONG_QUESTION_BANK, bank);
}

export function removeWrongQuestionId(id) {
  const ids = getWrongQuestionIds();
  ids.delete(id);
  writeJson(STORAGE_KEYS.WRONG_QUESTION_IDS, [...ids]);

  const bank = readJson(STORAGE_KEYS.WRONG_QUESTION_BANK, {});
  delete bank[id];
  writeJson(STORAGE_KEYS.WRONG_QUESTION_BANK, bank);
}

export function getWrongQuestionBank() {
  const ids = getWrongQuestionIds();
  const bank = readJson(STORAGE_KEYS.WRONG_QUESTION_BANK, {});
  return [...ids].map((id) => bank[id]).filter(Boolean);
}

export function resetSolvedQuestionIds() {
  localStorage.removeItem(STORAGE_KEYS.SOLVED_QUESTION_IDS);
}

export function getQuizHistory() {
  return getArray(STORAGE_KEYS.QUIZ_HISTORY);
}

export function addQuizHistory(entry) {
  const history = [entry, ...getQuizHistory()].slice(0, 40);
  writeJson(STORAGE_KEYS.QUIZ_HISTORY, history);
}

export function getDeviceMode() {
  const value = localStorage.getItem(STORAGE_KEYS.DEVICE_MODE);
  return value === "pc" || value === "touch" ? value : null;
}

export function setDeviceMode(mode) {
  if (mode !== "pc" && mode !== "touch") return;
  localStorage.setItem(STORAGE_KEYS.DEVICE_MODE, mode);
}

export function resetDeviceMode() {
  localStorage.removeItem(STORAGE_KEYS.DEVICE_MODE);
}

