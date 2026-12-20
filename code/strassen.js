/**
 * Algorithm : Strassen's Matrix Multiplication (vs. Conventional Multiplication)
 * Student   : Monil Parganiha | Roll No.: 547 | USN: 01FE25BCS365
 * Course    : Design and Analysis of Algorithms Lab (Semester III)
 * Run       : node code/strassen.js
 */

// Helper: create an n x n matrix filled with 0
function createMatrix(n) {
  return Array.from({ length: n }, () => new Array(n).fill(0));
}

// Helper: find the next power of 2 that is >= n
function nextPowerOfTwo(n) {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

// Helper: pad a matrix with zeros to make its size size x size
function padMatrix(M, size) {
  const result = createMatrix(size);
  for (let i = 0; i < M.length; i++) {
    for (let j = 0; j < M[0].length; j++) {
      result[i][j] = M[i][j];
    }
  }
  return result;
}

// Helper: trim a padded matrix back to rows x cols
function trimMatrix(M, rows, cols) {
  return Array.from({ length: rows }, (_, i) => M[i].slice(0, cols));
}

// Helper: add two square matrices A and B
function addMatrix(A, B) {
  const n = A.length;
  const C = createMatrix(n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      C[i][j] = A[i][j] + B[i][j];
    }
  }
  return C;
}

// Helper: subtract matrix B from matrix A (A - B)
function subMatrix(A, B) {
  const n = A.length;
  const C = createMatrix(n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      C[i][j] = A[i][j] - B[i][j];
    }
  }
  return C;
}

// Helper: split an n x n matrix into four (n/2) x (n/2) quadrants
function splitMatrix(M) {
  const mid = M.length / 2;
  const A11 = createMatrix(mid);
  const A12 = createMatrix(mid);
  const A21 = createMatrix(mid);
  const A22 = createMatrix(mid);

  for (let i = 0; i < mid; i++) {
    for (let j = 0; j < mid; j++) {
      A11[i][j] = M[i][j];
      A12[i][j] = M[i][j + mid];
      A21[i][j] = M[i + mid][j];
      A22[i][j] = M[i + mid][j + mid];
    }
  }
  return [A11, A12, A21, A22];
}

// Helper: join four quadrants into one full n x n matrix
function joinMatrix(C11, C12, C21, C22) {
  const mid = C11.length;
  const C = createMatrix(mid * 2);
  for (let i = 0; i < mid; i++) {
    for (let j = 0; j < mid; j++) {
      C[i][j] = C11[i][j];
      C[i][j + mid] = C12[i][j];
      C[i + mid][j] = C21[i][j];
      C[i + mid][j + mid] = C22[i][j];
    }
  }
  return C;
}

// Standard (Conventional) matrix multiplication - O(n^3)
function conventionalMultiply(A, B) {
  const rows = A.length;
  const common = A[0].length;
  const cols = B[0].length;
  const C = Array.from({ length: rows }, () => new Array(cols).fill(0));

  for (let i = 0; i < rows; i++) {
    for (let k = 0; k < common; k++) {
      for (let j = 0; j < cols; j++) {
        C[i][j] += A[i][k] * B[k][j];
      }
    }
  }
  return C;
}

// Recursive Strassen step on power-of-2 square matrices
function strassenCore(A, B, threshold = 1) {
  const n = A.length;

  // Base case: stop dividing at the chosen threshold
  if (n <= threshold) {
    return conventionalMultiply(A, B);
  }

  // Split both matrices into 4 smaller sub-matrices
  const [A11, A12, A21, A22] = splitMatrix(A);
  const [B11, B12, B21, B22] = splitMatrix(B);

  // Compute the 7 Strassen products (instead of 8 normal products)
  const M1 = strassenCore(addMatrix(A11, A22), addMatrix(B11, B22), threshold);
  const M2 = strassenCore(addMatrix(A21, A22), B11, threshold);
  const M3 = strassenCore(A11, subMatrix(B12, B22), threshold);
  const M4 = strassenCore(A22, subMatrix(B21, B11), threshold);
  const M5 = strassenCore(addMatrix(A11, A12), B22, threshold);
  const M6 = strassenCore(subMatrix(A21, A11), addMatrix(B11, B12), threshold);
  const M7 = strassenCore(subMatrix(A12, A22), addMatrix(B21, B22), threshold);

  // Combine the 7 products to build the 4 result quadrants
  const C11 = addMatrix(subMatrix(addMatrix(M1, M4), M5), M7);
  const C12 = addMatrix(M3, M5);
  const C21 = addMatrix(M2, M4);
  const C22 = addMatrix(addMatrix(subMatrix(M1, M2), M3), M6);

  return joinMatrix(C11, C12, C21, C22);
}

// Public Strassen function: handles any rectangular/non-power-of-2 size
function strassenMultiply(A, B, threshold = 1) {
  const rows = A.length;
  const common = A[0].length;
  const cols = B[0].length;
  const maxDim = Math.max(rows, common, cols);
  const size = nextPowerOfTwo(maxDim);

  const paddedA = padMatrix(A, size);
  const paddedB = padMatrix(B, size);
  const paddedC = strassenCore(paddedA, paddedB, threshold);

  return trimMatrix(paddedC, rows, cols);
}

// Helper: check if two matrices are completely equal
function matricesEqual(X, Y) {
  if (X.length !== Y.length || X[0].length !== Y[0].length) return false;
  for (let i = 0; i < X.length; i++) {
    for (let j = 0; j < X[0].length; j++) {
      if (X[i][j] !== Y[i][j]) return false;
    }
  }
  return true;
}

function formatMatrix(M) {
  return M.map((row) => "[ " + row.map((v) => String(v).padStart(4)).join(" ") + " ]").join("\n");
}

// Run demo and test cases when executed directly
if (require.main === module) {
  console.log("=== Strassen's Matrix Multiplication Demo ===\n");

  const A = [
    [1, 3],
    [7, 5],
  ];
  const B = [
    [6, 8],
    [4, 2],
  ];

  console.log("Matrix A:\n" + formatMatrix(A));
  console.log("\nMatrix B:\n" + formatMatrix(B));
  console.log("\nStrassen Output:\n" + formatMatrix(strassenMultiply(A, B)));
  console.log("\nConventional Output:\n" + formatMatrix(conventionalMultiply(A, B)));

  const tests = [
    {
      name: "Normal 2x2 matrices",
      A: [[1, 3], [7, 5]],
      B: [[6, 8], [4, 2]],
    },
    {
      name: "Non-power-of-2 (3x3) matrices",
      A: [[1, 2, 3], [4, 5, 6], [7, 8, 9]],
      B: [[9, 8, 7], [6, 5, 4], [3, 2, 1]],
    },
    {
      name: "Boundary 1x1 matrix",
      A: [[7]],
      B: [[9]],
    },
    {
      name: "Special zero matrix",
      A: [[0, 0], [0, 0]],
      B: [[5, -3], [2, 8]],
    },
    {
      name: "Special identity matrix",
      A: [[4, -2], [3, 9]],
      B: [[1, 0], [0, 1]],
    },
    {
      name: "Negative numbers 2x2",
      A: [[-2, 4], [1, -3]],
      B: [[5, -1], [-3, 2]],
    },
  ];

  console.log("\n--- Test Case Summary ---");
  for (const t of tests) {
    const expected = conventionalMultiply(t.A, t.B);
    const actual = strassenMultiply(t.A, t.B);
    const pass = matricesEqual(expected, actual);
    console.log(`${pass ? "PASS" : "FAIL"} | ${t.name} -> ${JSON.stringify(actual)}`);
  }
}

module.exports = { conventionalMultiply, strassenMultiply, matricesEqual };
