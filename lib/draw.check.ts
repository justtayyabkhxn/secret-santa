// Run: node --experimental-strip-types lib/draw.check.ts
import assert from "node:assert";
import { draw } from "./draw.ts";

for (let n = 3; n <= 30; n++) {
  const people = Array.from({ length: n }, (_, i) => `p${i}`);
  for (let run = 0; run < 200; run++) {
    const m = draw(people);
    assert.equal(m.size, n);
    assert.equal(new Set(m.values()).size, n, "everyone receives exactly once");
    for (const [from, to] of m) assert.notEqual(from, to, "nobody draws themselves");
  }
}
console.log("draw ok");
