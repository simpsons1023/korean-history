const EVENT_DATA_URL = "./data/seongyugyeong-events.json";
const SOURCE_DATA_URL = "./data/seongyugyeong-sources.json";

export async function loadDatasets() {
  const [eventsPayload, sourcesPayload] = await Promise.all([
    fetch(EVENT_DATA_URL).then((response) => {
      if (!response.ok) throw new Error("성유경 T 사건 연표 파일을 불러오지 못했습니다.");
      return response.json();
    }),
    fetch(SOURCE_DATA_URL).then((response) => {
      if (!response.ok) throw new Error("성유경 T 사료 파일을 불러오지 못했습니다.");
      return response.json();
    }),
  ]);

  const events = eventsPayload.events;
  const sources = sourcesPayload.sources;
  assertDataset(events, sources);

  return {
    events: events.map(normalizeEventData).sort(compareEvents),
    sources: sources.map(normalizeSourceData),
    raw: { eventsPayload, sourcesPayload },
  };
}

export function assertDataset(events, sources) {
  if (!Array.isArray(events) || events.length === 0) {
    throw new Error("성유경 T 사건 연표 데이터가 올바르게 로딩되지 않았습니다.");
  }
  if (!Array.isArray(sources) || sources.length !== 36) {
    throw new Error("성유경 T 사료 데이터가 올바르게 로딩되지 않았습니다.");
  }
  if (events.some((item) => !item.id || !item.dateDisplay || !item.eventName)) {
    throw new Error("사건 연표 데이터 형식이 올바르지 않습니다.");
  }
  if (sources.some((item) => !item.id || !item.sourceTitle || !item.relatedEventName || !item.dateDisplay || !item.sourceText)) {
    throw new Error("사료 데이터 형식이 올바르지 않습니다.");
  }
}

export function normalizeEventData(item) {
  const unit = item.unit || item.unitCode || (item.sourcePdfPage ? `연표 PDF p.${item.sourcePdfPage}` : item.scope || item.source || "");
  const precision = item.precision || item.datePrecision || "";
  const sourceLabel = item.sourcePdfPage ? `연표 PDF p.${item.sourcePdfPage}` : item.source || item.scope || "";
  return {
    ...item,
    id: String(item.id),
    teacher: item.teacher || "성유경 T",
    unit,
    unitCode: item.unitCode || unit,
    event: item.eventName,
    eventName: item.eventName,
    dateDisplay: item.dateDisplay,
    year: item.year ?? null,
    month: item.month ?? null,
    day: item.day ?? null,
    precision,
    page: item.sourcePdfPage ?? "",
    active: item.active !== false && item.questionEligible !== false,
    sourceHint: null,
    sourceEligible: false,
    sourceLabel,
    sortIndex: getSortIndex(item),
  };
}

export function normalizeSourceData(item) {
  return {
    ...item,
    id: String(item.id),
    teacher: item.teacher || "성유경 T",
    active: item.active !== false,
    acceptedEventNames: Array.isArray(item.acceptedEventNames) && item.acceptedEventNames.length
      ? item.acceptedEventNames
      : [item.relatedEventName],
    precision: item.precision || item.answer?.precision || "period",
    year: item.year ?? item.answer?.year ?? null,
    month: item.month ?? item.answer?.month ?? null,
  };
}

export function compareEvents(a, b) {
  return a.sortIndex - b.sortIndex || (a.order ?? 0) - (b.order ?? 0);
}

export function getSortIndex(item) {
  const year = Number.isFinite(Number(item.year)) ? Number(item.year) : 9999;
  const month = Number.isFinite(Number(item.month)) ? Number(item.month) : 99;
  const day = Number.isFinite(Number(item.day)) ? Number(item.day) : 99;
  const order = Number.isFinite(Number(item.order)) ? Number(item.order) : 999;
  return year * 1000000 + month * 10000 + day * 100 + order;
}

export function getUnitOptions(events) {
  const units = new Map();
  events.forEach((event) => {
    if (!units.has(event.unitCode)) {
      units.set(event.unitCode, {
        code: event.unitCode,
        label: event.unit,
        count: 0,
      });
    }
    units.get(event.unitCode).count += 1;
  });
  return [...units.values()];
}
