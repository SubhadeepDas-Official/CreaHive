/** Turns a database error into a sentence we can show. Internal details stay hidden. */

export function publicDatabaseError(message: string) {
  if (/relation|syntax|permission denied|stack|duplicate key|column |jwt|row-level security|policy/i.test(message)) {
    return "That could not be saved. Try again."
  }
  return message.length > 180 ? "That could not be saved. Try again." : message
}
