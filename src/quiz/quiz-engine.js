import { dateMatches, escapeHtml, normalizeDateFreeText } from "./answer-utils.js";
import { eventNameSimilarityPercent, similarityLabel } from "./answer-similarity.js";
import { QUESTION_TYPES } from "./question-factory.js";

export function gradeQuestion(question, answer) {
  switch (question.kind) {
    case QUESTION_TYPES.EVENT_TO_DATE:
      return gradeEventToDate(question, answer);
    case QUESTION_TYPES.DATE_TO_EVENT:
      return gradeDateToEvent(question, answer);
    case QUESTION_TYPES.ORDER_EVENTS:
      return gradeOrderEvents(question, answer);
    case QUESTION_TYPES.FIX_WRONG_DATE:
      return gradeFixWrongDate(question, answer);
    case QUESTION_TYPES.SOURCE_TO_EVENT_DATE:
      return gradeSourceQuestion(question, answer);
    default:
      throw new Error("알 수 없는 문제 유형입니다.");
  }
}

function baseResult(question, isCorrect, detailHtml, summary, extra = {}) {
  return {
    id: question.id,
    kind: question.kind,
    typeLabel: question.typeLabel,
    question,
    isCorrect,
    shouldReview: !isCorrect,
    detailHtml,
    summary,
    ...extra,
  };
}

function gradeEventToDate(question, answer) {
  const input = answer.date || "";
  const isCorrect = dateMatches(input, question.event);
  const detailHtml = `
    <div class="feedback-box">
      <strong>${isCorrect ? "정답입니다." : "다시 확인하면 좋습니다."}</strong>
      <br />올바른 날짜: ${escapeHtml(question.event.dateDisplay)}
      <br />사건명: ${escapeHtml(question.event.eventName)}
      <br />소단원/범위: ${escapeHtml(question.event.unit)}
      <br />출처: ${escapeHtml(question.event.sourceLabel)}
    </div>
  `;
  return baseResult(
    question,
    isCorrect,
    detailHtml,
    `${question.event.eventName} / 정답 날짜 ${question.event.dateDisplay}`
  );
}

function gradeDateToEvent(question, answer) {
  const selectedId = answer.choice || "";
  const isCorrect = selectedId === question.event.id;
  const selected = question.choices.find((choice) => choice.id === selectedId);
  const detailHtml = `
    <div class="feedback-box">
      <strong>${isCorrect ? "정답입니다." : "다시 확인하면 좋습니다."}</strong>
      <br />날짜: ${escapeHtml(question.event.dateDisplay)}
      <br />정답 사건: ${escapeHtml(question.event.eventName)}
      <br />선택한 사건: ${escapeHtml(selected?.eventName || "선택 없음")}
      <br />출처: ${escapeHtml(question.event.sourceLabel)}
    </div>
  `;
  return baseResult(
    question,
    isCorrect,
    detailHtml,
    `${question.event.dateDisplay} / 정답 사건 ${question.event.eventName}`
  );
}

function gradeOrderEvents(question, answer) {
  const userOrder = answer.order || [];
  const isCorrect = question.correctOrder.join("|") === userOrder.join("|");
  const correctText = question.correctEvents
    .map((event, index) => `${index + 1}. ${event.dateDisplay} ${event.eventName}`)
    .join("<br />");
  const detailHtml = `
    <div class="feedback-box">
      <strong>${isCorrect ? "정답입니다." : "순서를 다시 복습해보세요."}</strong>
      <br /><br />올바른 순서<br />${correctText}
    </div>
  `;
  return baseResult(
    question,
    isCorrect,
    detailHtml,
    `정답 순서: ${question.correctEvents.map((event) => event.eventName).join(" → ")}`
  );
}

function gradeFixWrongDate(question, answer) {
  const selectedKey = answer.statement || "";
  const selectedSentence = question.sentences.find((item) => item.key === selectedKey);
  const statementCorrect = selectedKey === question.wrongEvent.id;
  const dateCorrect = dateMatches(answer.date || "", question.wrongEvent);
  const isCorrect = statementCorrect && dateCorrect;
  const detailHtml = `
    <div class="feedback-box">
      <strong>${isCorrect ? "완전 정답입니다." : "부분 채점 결과를 확인하세요."}</strong>
      <br />틀린 문장 선택: ${statementCorrect ? "맞음" : "틀림"}
      <br />올바른 날짜 입력: ${dateCorrect ? "맞음" : "틀림"}
      <br />사용자가 선택한 문장: ${escapeHtml(selectedSentence ? sentenceText(selectedSentence) : "선택 없음")}
      <br />실제 틀린 문장: ${escapeHtml(sentenceText(question.sentences.find((item) => item.isWrong)))}
      <br />사용자 입력 날짜: ${escapeHtml(answer.date || "")}
      <br />올바른 날짜: ${escapeHtml(question.correctDate)}
      <br />정답 사건명: ${escapeHtml(question.wrongEvent.eventName)}
    </div>
  `;
  return baseResult(
    question,
    isCorrect,
    detailHtml,
    `${question.wrongEvent.eventName} / 올바른 날짜 ${question.correctDate}`,
    { statementCorrect, dateCorrect }
  );
}

function gradeSourceQuestion(question, answer) {
  const source = question.source;
  const percent = eventNameSimilarityPercent(answer.eventName || "", source.acceptedEventNames);
  const dateIsCorrect = dateMatches(answer.date || "", source, answer.dateSplit);
  const shouldReview = percent < 90 || !dateIsCorrect;
  const isCorrect = !shouldReview;
  const detailHtml = `
    <div class="feedback-box">
      <strong>사료 문제 결과</strong>
      <br />정확한 관련 사건명: ${escapeHtml(source.relatedEventName)}
      <br />정확한 연도·월·시기: ${escapeHtml(source.dateDisplay)}
      <br />사료 제목: ${escapeHtml(source.sourceTitle)}
      <br />교과서 쪽수: ${escapeHtml(source.textbookPage)}
      <br />사용자 입력 사건명: ${escapeHtml(answer.eventName || "")}
      <br />사건명 유사도: ${percent}% (${similarityLabel(percent)})
      <br />사용자 입력 날짜: ${escapeHtml(sourceUserDate(answer))}
      <br />날짜 일치 여부: ${dateIsCorrect ? "일치" : "불일치"}
    </div>
  `;

  return {
    ...baseResult(
      question,
      isCorrect,
      detailHtml,
      `${source.relatedEventName} / ${source.dateDisplay} / 유사도 ${percent}%`,
      { eventNameSimilarityPercent: percent, dateIsCorrect }
    ),
    shouldReview,
  };
}

function sourceUserDate(answer) {
  if (answer.dateSplit?.year || answer.dateSplit?.month) {
    return `${answer.dateSplit.year || ""}${answer.dateSplit.month ? `년 ${answer.dateSplit.month}월` : ""}`;
  }
  return answer.date || "";
}

function sentenceText(item) {
  if (!item) return "";
  return `${item.event.eventName}은/는 ${item.displayedDate}에 일어났다.`;
}

export function createQuizResult(quiz) {
  const total = quiz.answers.length;
  const correct = quiz.answers.filter((item) => item.isCorrect).length;
  const rate = total ? Math.round((correct / total) * 100) : 0;
  return {
    mode: quiz.mode,
    setup: quiz.setup,
    results: quiz.answers,
    reviewQuestions: quiz.answers.filter((item) => item.shouldReview).map((item) => item.question),
    summary: {
      total,
      correct,
      wrong: total - correct,
      rate,
    },
  };
}

export function historyEntryFromResult(result) {
  const setup = result.setup || {};
  return {
    date: new Date().toLocaleString("ko-KR"),
    teacher: setup.teacher || "성유경 T",
    units: setup.units?.length ? setup.units.join(", ") : "사료 문제",
    types: setup.types?.length ? setup.types.join(", ") : result.mode === "source" ? "사료 문제" : "오답 복습",
    count: result.summary.total,
    correct: result.summary.correct,
    rate: result.summary.rate,
  };
}

