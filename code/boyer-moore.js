/**
 * Algorithm : Boyer-Moore Pattern Matching (Bad-Character + Good-Suffix) vs. Brute Force
 * Student   : Monil Parganiha | Roll No.: 547 | USN: 01FE25BCS365
 * Course    : Design and Analysis of Algorithms Lab (Semester III)
 * Run       : node code/boyer-moore.js
 */

// Precompute the last position of each character inside the pattern
function buildBadCharTable(pattern) {
  const table = new Map();
  for (let i = 0; i < pattern.length; i++) {
    table.set(pattern[i], i);
  }
  return table;
}

// Precompute shift distances for the Good-Suffix rule
function buildGoodSuffixTable(pattern) {
  const m = pattern.length;
  const shift = new Array(m + 1).fill(0);
  const borderPos = new Array(m + 1).fill(0);

  // Case 1: matching suffix appears elsewhere inside the pattern
  let i = m;
  let j = m + 1;
  borderPos[i] = j;

  while (i > 0) {
    while (j <= m && pattern[i - 1] !== pattern[j - 1]) {
      if (shift[j] === 0) {
        shift[j] = j - i;
      }
      j = borderPos[j];
    }
    i--;
    j--;
    borderPos[i] = j;
  }

  // Case 2: only a prefix of the pattern matches part of the suffix
  j = borderPos[0];
  for (i = 0; i <= m; i++) {
    if (shift[i] === 0) {
      shift[i] = j;
    }
    if (i === j) {
      j = borderPos[j];
    }
  }
  return shift;
}

// Boyer-Moore search using BOTH Bad-Character and Good-Suffix rules
function boyerMooreSearch(text, pattern) {
  const n = text.length;
  const m = pattern.length;
  const matches = [];
  let comparisons = 0;

  if (m === 0 || m > n) {
    return { matches, comparisons };
  }

  const badChar = buildBadCharTable(pattern);
  const goodSuffix = buildGoodSuffixTable(pattern);

  let s = 0; // current alignment shift
  while (s <= n - m) {
    let j = m - 1;

    // Compare pattern from RIGHT to LEFT
    while (j >= 0) {
      comparisons++;
      if (pattern[j] === text[s + j]) {
        j--;
      } else {
        break;
      }
    }

    if (j < 0) {
      // Full match found at index s!
      matches.push(s);
      s += goodSuffix[0];
    } else {
      const mismatchedChar = text[s + j];
      const lastPos = badChar.has(mismatchedChar) ? badChar.get(mismatchedChar) : -1;
      const badCharShift = Math.max(1, j - lastPos);
      const goodSuffixShift = goodSuffix[j + 1];
      s += Math.max(badCharShift, goodSuffixShift);
    }
  }

  return { matches, comparisons };
}

// Alternative approach: Brute Force (Naive) pattern matching
function bruteForceSearch(text, pattern) {
  const n = text.length;
  const m = pattern.length;
  const matches = [];
  let comparisons = 0;

  if (m === 0 || m > n) {
    return { matches, comparisons };
  }

  for (let i = 0; i <= n - m; i++) {
    let j = 0;
    while (j < m) {
      comparisons++;
      if (text[i + j] === pattern[j]) {
        j++;
      } else {
        break;
      }
    }
    if (j === m) {
      matches.push(i);
    }
  }

  return { matches, comparisons };
}

if (require.main === module) {
  console.log("=== Boyer-Moore Pattern Matching Demo ===\n");

  const text = "HERE IS A SIMPLE EXAMPLE";
  const pattern = "EXAMPLE";

  const bm = boyerMooreSearch(text, pattern);
  const bf = bruteForceSearch(text, pattern);

  console.log("Text   :", text);
  console.log("Pattern:", pattern);
  console.log(`Boyer-Moore -> matches: [${bm.matches}], comparisons: ${bm.comparisons}`);
  console.log(`Brute Force -> matches: [${bf.matches}], comparisons: ${bf.comparisons}`);

  console.log("\n--- Test Case Summary ---");
  const tests = [
    { name: "Normal single match", text: "HERE IS A SIMPLE EXAMPLE", pat: "EXAMPLE", exp: [17] },
    { name: "Multiple overlapping matches", text: "ABABABA", pat: "ABA", exp: [0, 2, 4] },
    { name: "Pattern not found", text: "HELLO WORLD", pat: "XYZ", exp: [] },
    { name: "Boundary empty pattern", text: "ABCDEF", pat: "", exp: [] },
    { name: "Boundary pattern longer than text", text: "HI", pat: "HELLO", exp: [] },
    { name: "Special exact full match", text: "ALGORITHM", pat: "ALGORITHM", exp: [0] },
    { name: "Repeated characters worst-case style", text: "AAAAAAAAAAB", pat: "AAAB", exp: [7] },
  ];

  for (const t of tests) {
    const res = boyerMooreSearch(t.text, t.pat);
    const ok = JSON.stringify(res.matches) === JSON.stringify(t.exp);
    console.log(
      `${ok ? "PASS" : "FAIL"} | ${t.name} -> matches=${JSON.stringify(res.matches)} (comparisons=${res.comparisons})`
    );
  }
}

module.exports = { boyerMooreSearch, bruteForceSearch, buildBadCharTable, buildGoodSuffixTable };
