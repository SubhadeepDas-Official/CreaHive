/** Shared card colors so neighbors are mixed, not a fixed sequence. */

const cardFills = ["#c6f135", "#c4b5fd", "#ff8f6b", "#ff9ec8", "#2ed3c7", "#ffe566", "#7fd4ff", "#c9b6ff"]

/** A stable mix from each id, then nudged so two neighbors are not the same color. */
export function mixedCardFills(ids: string[]) {
  const fills: string[] = []
  for (const id of ids) {
    let hash = 2166136261
    for (let index = 0; index < id.length; index += 1) {
      hash = Math.imul(hash ^ id.charCodeAt(index), 16777619)
    }
    let pick = (hash >>> 0) % cardFills.length
    if (fills.at(-1) === cardFills[pick]) pick = (pick + 3) % cardFills.length
    fills.push(cardFills[pick])
  }
  return fills
}
