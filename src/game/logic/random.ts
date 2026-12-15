export type Random = () => number;

export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** Like shuffle, but never gives the cards in the order that is the answer. */
export function mix<T>(items: readonly T[], random: Random = Math.random): T[] {
  const result = shuffle(items, random);
  return result.length > 1 && result.every((item, i) => item === items[i])
    ? [...result.slice(1), result[0]!]
    : result;
}

/** Draws requests for the data access desk, with about as many permitted as prohibited ones. */
export function drawRequests(
  requests: readonly { permitted: boolean }[],
  count: number,
  random: Random = Math.random,
): number[] {
  const positions = shuffle(
    requests.map((_, i) => i),
    random,
  );
  const nice = positions.filter((i) => requests[i]!.permitted);
  const naughty = positions.filter((i) => !requests[i]!.permitted);
  const wantedNice = Math.min(nice.length, Math.max(Math.ceil(count / 2), count - naughty.length));
  return shuffle(
    [...nice.slice(0, wantedNice), ...naughty.slice(0, count - wantedNice)],
    random,
  );
}
