/**
 * Adds the question returned by the server to the loaded ones, unless it is
 * already there. The server counts every question it creates, so keeping all of
 * them stops the page from falling behind the server's question count.
 *
 * @param {Array<Object>} questionHistory - Questions in the order they were asked
 * @param {Object} [nextQuestion] - Question returned after submitting an answer
 */
export function addLoadedQuestion(questionHistory, nextQuestion) {
  if (!nextQuestion || questionHistory.some(({ _id }) => _id === nextQuestion._id)) {
    return questionHistory;
  }
  return [...questionHistory, nextQuestion];
}
