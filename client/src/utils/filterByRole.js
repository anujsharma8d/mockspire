// Case-insensitive, partial match on the interview role. Returns a new array
// (or the original one for an empty query) and never mutates the input.
export const filterByRole = (results, query) => {
  const term = query.trim().toLowerCase();

  if (!term) return results;

  return results.filter((item) =>
    (item.role ?? "").toLowerCase().includes(term),
  );
};
