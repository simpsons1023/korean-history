export function filterUnsolved(questions, solvedIds, includeSolved = false) {
  if (includeSolved) return questions;
  return questions.filter((question) => !solvedIds.has(question.id));
}

