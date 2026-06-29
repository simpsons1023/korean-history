export function normalizeDateFreeText(value = "") {
  return String(value)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[.。]/g, "")
    .replace(/[~∼－—–-]/g, "~")
    .replace(/년/g, "")
    .replace(/월/g, "")
    .replace(/일/g, "")
    .trim();
}

export function normalizeYear(value = "") {
  const match = String(value).normalize("NFKC").match(/\d{3,4}/);
  return match ? match[0] : "";
}

export function parseYearMonth(value = "") {
  const numbers = String(value).normalize("NFKC").match(/\d+/g) || [];
  return {
    year: numbers[0] ? Number(numbers[0]) : null,
    month: numbers[1] ? Number(numbers[1]) : null,
  };
}

export function parseYearMonthDay(value = "") {
  const numbers = String(value).normalize("NFKC").match(/\d+/g) || [];
  return {
    year: numbers[0] ? Number(numbers[0]) : null,
    month: numbers[1] ? Number(numbers[1]) : null,
    day: numbers[2] ? Number(numbers[2]) : null,
  };
}

export function dateMatches(input, item, split = {}) {
  if (!item) return false;
  const precision = item.precision || "year";

  if (precision === "year") {
    return normalizeYear(input || split.year) === String(item.year);
  }

  if (precision === "month") {
    const merged = split.year || split.month ? `${split.year || ""} ${split.month || ""}` : input;
    const parsed = parseYearMonth(merged);
    return parsed.year === Number(item.year) && parsed.month === Number(item.month);
  }

  if (precision === "day") {
    const parsed = parseYearMonthDay(input);
    const fallbackMonthOk = parsed.month === Number(item.month);
    const dayOk = item.day == null || parsed.day === Number(item.day);
    return parsed.year === Number(item.year) && fallbackMonthOk && dayOk;
  }

  return normalizeDateFreeText(input) === normalizeDateFreeText(item.dateDisplay);
}

export function displayAnswerDate(item) {
  return item?.dateDisplay ?? "";
}

export function shuffle(array) {
  const items = [...array];
  for (let index = items.length - 1; index > 0; index -= 1) {
    const next = Math.floor(Math.random() * (index + 1));
    [items[index], items[next]] = [items[next], items[index]];
  }
  return items;
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

