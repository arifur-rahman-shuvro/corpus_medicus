/** "Did you mean": Pagefind has no spelling tolerance, so titles and aliases are compared here. */
export function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length]!;
}

const words = (text: string) => text.toLocaleLowerCase('en').split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** The closest known word for each mistyped word, or undefined when nothing would change. */
export function suggest(query: string, terms: readonly string[]): string | undefined {
  const known = [...new Set(terms.flatMap(words))];
  let changed = false;
  const out = words(query).map((word) => {
    if (word.length < 3 || known.some((k) => k.startsWith(word))) return word;
    const limit = word.length > 5 ? 2 : 1;
    let best: string | undefined;
    let score = limit + 1;
    for (const k of known) {
      const d = distance(word, k);
      if (d < score) [best, score] = [k, d];
    }
    if (best) changed = true;
    return best ?? word;
  });
  return changed ? out.join(' ') : undefined;
}
