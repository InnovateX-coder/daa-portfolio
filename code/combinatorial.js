/**
 * Algorithm : Generating Combinatorial Objects (Permutations, Combinations, Subsets)
 * Student   : Monil Parganiha | Roll No.: 547 | USN: 01FE25BCS365
 * Course    : Design and Analysis of Algorithms Lab (Semester III)
 * Run       : node code/combinatorial.js
 */

// 1. Generate all permutations of an array using backtracking (swap method)
// Total count for n distinct items = n!
function generatePermutations(items) {
  const arr = [...items];
  const result = [];

  function backtrack(start) {
    // Base case: every position has been fixed
    if (start === arr.length) {
      result.push([...arr]);
      return;
    }

    // Try placing each remaining element at index 'start'
    for (let i = start; i < arr.length; i++) {
      [arr[start], arr[i]] = [arr[i], arr[start]]; // choose
      backtrack(start + 1);                        // explore
      [arr[start], arr[i]] = [arr[i], arr[start]]; // undo (backtrack)
    }
  }

  backtrack(0);
  return result;
}

// 2. Generate all combinations of size k from an array (order does NOT matter)
// Total count = C(n, k) = n! / (k! * (n - k)!)
function generateCombinations(items, k) {
  const result = [];
  const current = [];

  if (k < 0 || k > items.length) return result;

  function backtrack(start) {
    // Base case: we picked k items
    if (current.length === k) {
      result.push([...current]);
      return;
    }

    // Remaining spots needed helps prune useless branches
    const needed = k - current.length;
    for (let i = start; i <= items.length - needed; i++) {
      current.push(items[i]);   // choose
      backtrack(i + 1);         // move forward only (no repeats)
      current.pop();            // undo (backtrack)
    }
  }

  backtrack(0);
  return result;
}

// 3. Generate all subsets (Power Set) using include/exclude recursion
// Total count = 2^n
function generateSubsets(items) {
  const result = [];
  const current = [];

  function backtrack(index) {
    if (index === items.length) {
      result.push([...current]);
      return;
    }

    // Choice 1: skip items[index]
    backtrack(index + 1);

    // Choice 2: include items[index]
    current.push(items[index]);
    backtrack(index + 1);
    current.pop();
  }

  backtrack(0);
  return result;
}

// Alternative approach for subsets: Bitmask loop (no recursion stack)
function generateSubsetsBitmask(items) {
  const n = items.length;
  const total = 1 << n; // 2^n subsets
  const result = [];

  for (let mask = 0; mask < total; mask++) {
    const subset = [];
    for (let i = 0; i < n; i++) {
      // Check if the i-th bit is 1
      if ((mask & (1 << i)) !== 0) {
        subset.push(items[i]);
      }
    }
    result.push(subset);
  }
  return result;
}

if (require.main === module) {
  console.log("=== Generating Combinatorial Objects Demo ===\n");

  const items = ["A", "B", "C"];
  const perms = generatePermutations(items);
  const combs = generateCombinations(items, 2);
  const subsets = generateSubsets(items);
  const bitSubsets = generateSubsetsBitmask(items);

  console.log("Input:", JSON.stringify(items));
  console.log(`\nPermutations (${perms.length}):`, perms.map((p) => p.join("")).join(", "));
  console.log(`Combinations k=2 (${combs.length}):`, combs.map((c) => "{" + c.join(",") + "}").join(", "));
  console.log(`Subsets Recursive (${subsets.length}):`, subsets.map((s) => "{" + s.join(",") + "}").join(", "));
  console.log(`Subsets Bitmask   (${bitSubsets.length}):`, bitSubsets.map((s) => "{" + s.join(",") + "}").join(", "));

  console.log("\n--- Test Case Summary ---");
  const checks = [
    ["Normal n=3 permutations count", generatePermutations(["A", "B", "C"]).length, 6],
    ["Normal n=4, k=2 combinations count", generateCombinations([1, 2, 3, 4], 2).length, 6],
    ["Normal n=3 subsets count", generateSubsets(["A", "B", "C"]).length, 8],
    ["Boundary empty array permutations", generatePermutations([]).length, 1],
    ["Boundary k=0 combinations", generateCombinations([1, 2, 3], 0).length, 1],
    ["Boundary k>n combinations", generateCombinations([1, 2], 5).length, 0],
    ["Special single item subsets", generateSubsets(["X"]).length, 2],
  ];

  for (const [label, actual, expected] of checks) {
    console.log(`${actual === expected ? "PASS" : "FAIL"} | ${label} -> expected ${expected}, got ${actual}`);
  }
}

module.exports = {
  generatePermutations,
  generateCombinations,
  generateSubsets,
  generateSubsetsBitmask,
};
