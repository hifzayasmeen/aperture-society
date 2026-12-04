// loop-practice.js - separate console test for a do...while loop.
// Run it with:  node loop-practice.js   (or paste it into the browser console)

// Adds up the prices in an array using do...while.
// do...while ALWAYS runs its body once before checking the condition,
// so with an EMPTY array it would read prices[0], which is undefined,
// and the total would become NaN. That is why we guard first.
function sumPricesDoWhile(prices) {
  if (prices.length === 0) {     // guard for the empty array
    return 0;
  }

  let total = 0;
  let index = 0;
  do {
    total += prices[index];
    index++;
  } while (index < prices.length);

  return total;
}

// ---- tests ----
const samplePrices = [1200, 800, 500];          // non-empty sample (from my catalogue)
console.log("Sample prices:", samplePrices);
console.log("Total with do...while:", sumPricesDoWhile(samplePrices));   // expect 2500

const emptyPrices = [];
console.log("Empty array total (guarded):", sumPricesDoWhile(emptyPrices)); // expect 0

// What would happen WITHOUT the guard (shown only to explain the problem):
let unsafeTotal = 0;
let unsafeIndex = 0;
do {
  unsafeTotal += emptyPrices[unsafeIndex];      // undefined
  unsafeIndex++;
} while (unsafeIndex < emptyPrices.length);
console.log("Empty array total WITHOUT guard:", unsafeTotal);               // NaN
