/**
 * Returns the question that follows the current one if it was already loaded,
 * or null when the candidate is on the latest question.
 *
 * @param {Array<Object>} questionHistory - Questions in the order they were asked
 * @param {number} currentQuestionNumber - 1-based position of the current question
 */
export function getLoadedNextQuestion(questionHistory, currentQuestionNumber) {
  return questionHistory[currentQuestionNumber] ?? null;
}
