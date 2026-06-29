import { dateMatches, displayAnswerDate, shuffle } from "./answer-utils.js";
import { filterUnsolved } from "./duplicate-filter.js";

export const QUESTION_TYPES = {
  EVENT_TO_DATE: "event_to_date",
  DATE_TO_EVENT: "date_to_event",
  ORDER_EVENTS: "order_events",
  FIX_WRONG_DATE: "fix_wrong_date",
  SOURCE_TO_EVENT_DATE: "source_to_event_date",
};

export const QUESTION_LABELS = {
  [QUESTION_TYPES.EVENT_TO_DATE]: "사건 → 날짜",
  [QUESTION_TYPES.DATE_TO_EVENT]: "날짜 → 사건",
  [QUESTION_TYPES.ORDER_EVENTS]: "사건 순서 배열",
  [QUESTION_TYPES.FIX_WRONG_DATE]: "연도 오류 고치기",
  [QUESTION_TYPES.SOURCE_TO_EVENT_DATE]: "사료 문제",
};

export function createGeneralQuestionPool(events, setup, solvedIds, options = {}) {
  const selectedTypes = new Set(setup.types);
  const selectedUnits = new Set(setup.units);
  const baseEvents = events.filter((event) => {
    return event.active && event.teacher === "성유경 T" && selectedUnits.has(event.unitCode);
  });

  let questions = [];
  if (selectedTypes.has(QUESTION_TYPES.EVENT_TO_DATE)) {
    questions = questions.concat(baseEvents.map(createEventToDateQuestion));
  }
  if (selectedTypes.has(QUESTION_TYPES.DATE_TO_EVENT)) {
    questions = questions.concat(baseEvents.map((event) => createDateToEventQuestion(event, baseEvents, events)));
  }
  if (selectedTypes.has(QUESTION_TYPES.ORDER_EVENTS)) {
    questions = questions.concat(createOrderEventQuestions(baseEvents));
  }
  if (selectedTypes.has(QUESTION_TYPES.FIX_WRONG_DATE)) {
    questions = questions.concat(createFixWrongDateQuestions(baseEvents));
  }

  return filterUnsolved(questions, solvedIds, options.includeSolved);
}

export function createSourceQuestionPool(sources, setup, solvedIds, options = {}) {
  const displayMode = setup.displayMode || "auto";
  const questions = sources
    .filter((source) => source.active)
    .map((source) => createSourceQuestion(source, displayMode));
  return filterUnsolved(questions, solvedIds, options.includeSolved);
}

export function pickQuestionSet(pool, countChoice) {
  const shuffled = shuffle(pool);
  if (countChoice === "all") return shuffled;
  const requested = Number(countChoice);
  return shuffled.slice(0, Math.min(requested, shuffled.length));
}

function createEventToDateQuestion(event) {
  return {
    id: `event_to_date::${event.id}`,
    kind: QUESTION_TYPES.EVENT_TO_DATE,
    typeLabel: QUESTION_LABELS[QUESTION_TYPES.EVENT_TO_DATE],
    event,
    summarySeed: event.eventName,
  };
}

function createDateToEventQuestion(event, scopedEvents, allEvents) {
  const choices = buildChoices(event, scopedEvents, allEvents);
  return {
    id: `date_to_event::${event.id}`,
    kind: QUESTION_TYPES.DATE_TO_EVENT,
    typeLabel: QUESTION_LABELS[QUESTION_TYPES.DATE_TO_EVENT],
    event,
    choices,
    summarySeed: event.dateDisplay,
  };
}

function createOrderEventQuestions(events) {
  const sortable = events
    .filter((event) => Number.isFinite(event.sortIndex))
    .filter((event) => event.year !== null);
  const questions = [];
  const shuffled = shuffle(sortable);

  for (let index = 0; index <= shuffled.length - 4; index += 4) {
    const group = shuffled.slice(index, index + 4);
    const unique = new Set(group.map((event) => `${event.year}-${event.month ?? ""}-${event.day ?? ""}`));
    if (unique.size < 4) continue;
    const sorted = [...group].sort((a, b) => a.sortIndex - b.sortIndex);
    questions.push({
      id: `order_events::${sorted.map((event) => event.id).join("-")}`,
      kind: QUESTION_TYPES.ORDER_EVENTS,
      typeLabel: QUESTION_LABELS[QUESTION_TYPES.ORDER_EVENTS],
      items: shuffle(group),
      correctOrder: sorted.map((event) => event.id),
      correctEvents: sorted,
      summarySeed: sorted.map((event) => event.eventName).join(", "),
    });
  }

  return questions;
}

function createFixWrongDateQuestions(events) {
  const precise = events.filter((event) => ["year", "month", "day"].includes(event.precision));
  if (precise.length < 6) return [];

  return precise.map((wrongEvent, index) => {
    const otherPool = precise.filter((event) => event.id !== wrongEvent.id && event.dateDisplay !== wrongEvent.dateDisplay);
    const wrongDateSource = otherPool[index % otherPool.length];
    const companions = shuffle(precise.filter((event) => event.id !== wrongEvent.id && event.id !== wrongDateSource.id)).slice(0, 4);
    const sentences = shuffle([
      ...companions.map((event) => ({
        key: event.id,
        event,
        displayedDate: displayAnswerDate(event),
        isWrong: false,
      })),
      {
        key: wrongEvent.id,
        event: wrongEvent,
        displayedDate: displayAnswerDate(wrongDateSource),
        isWrong: true,
      },
    ]);

    return {
      id: `fix_wrong_date::${wrongEvent.id}`,
      kind: QUESTION_TYPES.FIX_WRONG_DATE,
      typeLabel: QUESTION_LABELS[QUESTION_TYPES.FIX_WRONG_DATE],
      sentences,
      wrongEvent,
      correctDate: wrongEvent.dateDisplay,
      summarySeed: wrongEvent.eventName,
    };
  });
}

function createSourceQuestion(source, displayMode) {
  const mode = resolveSourceDisplayMode(source, displayMode);
  const excerpt = mode === "full" ? source.sourceText : pickExcerpt(source);
  return {
    id: `source_to_event_date::${source.id}`,
    kind: QUESTION_TYPES.SOURCE_TO_EVENT_DATE,
    typeLabel: QUESTION_LABELS[QUESTION_TYPES.SOURCE_TO_EVENT_DATE],
    source,
    displayMode: mode,
    excerpt,
    summarySeed: source.relatedEventName,
  };
}

function resolveSourceDisplayMode(source, displayMode) {
  if (displayMode === "full") return "full";
  if (displayMode === "excerpt") return "excerpt";
  const hasExcerpt = Array.isArray(source.quizExcerptCandidates) && source.quizExcerptCandidates.length;
  if (!hasExcerpt) return "full";
  return Math.random() > 0.45 ? "excerpt" : "full";
}

function pickExcerpt(source) {
  const candidates = Array.isArray(source.quizExcerptCandidates) ? source.quizExcerptCandidates.filter(Boolean) : [];
  if (!candidates.length) return source.sourceText;
  return shuffle(candidates)[0];
}

function buildChoices(correct, scopedEvents, allEvents) {
  const pools = [
    scopedEvents.filter((event) => event.id !== correct.id && event.dateDisplay !== correct.dateDisplay),
    scopedEvents.filter((event) => event.id !== correct.id),
    allEvents.filter((event) => event.active && event.teacher === correct.teacher && event.id !== correct.id),
    allEvents.filter((event) => event.active && event.id !== correct.id),
  ];

  const selected = [];
  for (const pool of pools) {
    for (const event of shuffle(pool)) {
      if (selected.length >= 4) break;
      if (!selected.some((item) => item.id === event.id)) selected.push(event);
    }
    if (selected.length >= 4) break;
  }

  return shuffle([correct, ...selected]).slice(0, 5);
}

export function canAnswerDate(input, item, split) {
  return dateMatches(input, item, split);
}

