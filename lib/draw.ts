// Shuffle, then everyone gifts the next person in the circle.
// One big loop: nobody draws themselves, no closed pairs (for n >= 3).
export function draw(tokens: string[]): Map<string, string> {
  const a = [...tokens];
  for (let i = a.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return new Map(a.map((t, i) => [t, a[(i + 1) % a.length]]));
}
