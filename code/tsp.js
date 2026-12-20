/**
 * Algorithm : Traveling Salesperson Problem (Branch-and-Bound vs. Brute Force)
 * Student   : Monil Parganiha | Roll No.: 547 | USN: 01FE25BCS365
 * Course    : Design and Analysis of Algorithms Lab (Semester III)
 * Run       : node code/tsp.js
 */

// Copy a 2D cost matrix safely
function cloneMatrix(M) {
  return M.map((row) => row.slice());
}

/**
 * Compute an admissible (never-overestimating) lower bound for completing the tour.
 * Every remaining city (plus the current city) must leave via at least one valid edge:
 *   - Current city must go to some unvisited city.
 *   - Each unvisited city must go to either another unvisited city or back to city 0.
 * Adding the cheapest possible outgoing edge for each gives a safe lower bound.
 */
function computeLowerBound(costMatrix, visited, currentCity, currentWeight) {
  const n = costMatrix.length;
  let bound = currentWeight;

  // Step 1: cheapest edge leaving the current city to an unvisited city
  let minFromCurrent = Infinity;
  for (let v = 0; v < n; v++) {
    if (!visited[v] && costMatrix[currentCity][v] < minFromCurrent) {
      minFromCurrent = costMatrix[currentCity][v];
    }
  }
  if (!Number.isFinite(minFromCurrent)) return Infinity;
  bound += minFromCurrent;

  // Step 2: cheapest edge leaving each unvisited city (to another unvisited city or city 0)
  for (let u = 0; u < n; u++) {
    if (visited[u]) continue;
    let minEdge = Infinity;
    for (let v = 0; v < n; v++) {
      if (v === u) continue;
      if (v === 0 || !visited[v]) {
        if (costMatrix[u][v] < minEdge) {
          minEdge = costMatrix[u][v];
        }
      }
    }
    if (!Number.isFinite(minEdge)) return Infinity;
    bound += minEdge;
  }

  return bound;
}

// Branch-and-Bound TSP using Best-First / DFS with admissible lower-bound pruning
function tspBranchAndBound(costMatrix) {
  const n = costMatrix.length;
  if (n <= 1) {
    return { minCost: 0, path: n === 1 ? [0] : [], nodesVisited: 1, pruned: 0 };
  }

  let bestCost = Infinity;
  let bestPath = [];
  let nodesVisited = 0;
  let pruned = 0;

  const visited = new Array(n).fill(false);
  const currPath = new Array(n + 1).fill(-1);
  visited[0] = true;
  currPath[0] = 0;

  function solve(currWeight, level) {
    nodesVisited++;

    // Base case: all cities visited -> add edge back to start city (0)
    if (level === n) {
      const returnEdge = costMatrix[currPath[level - 1]][0];
      if (Number.isFinite(returnEdge)) {
        const total = currWeight + returnEdge;
        if (total < bestCost) {
          bestCost = total;
          currPath[n] = 0;
          bestPath = currPath.slice();
        }
      }
      return;
    }

    const from = currPath[level - 1];

    // Sort candidate next cities by edge cost so we find a good solution early
    const candidates = [];
    for (let next = 1; next < n; next++) {
      if (!visited[next] && Number.isFinite(costMatrix[from][next])) {
        candidates.push({ city: next, cost: costMatrix[from][next] });
      }
    }
    candidates.sort((a, b) => a.cost - b.cost);

    for (const { city: next, cost: edgeCost } of candidates) {
      const nextWeight = currWeight + edgeCost;

      // Mark city visited and compute lower bound for this partial tour
      visited[next] = true;
      currPath[level] = next;

      let lowerBound;
      if (level + 1 === n) {
        lowerBound = nextWeight + costMatrix[next][0];
      } else {
        lowerBound = computeLowerBound(costMatrix, visited, next, nextWeight);
      }

      // Explore only if this branch can beat our best tour found so far
      if (lowerBound < bestCost) {
        solve(nextWeight, level + 1);
      } else {
        pruned++; // safely skip this non-promising branch
      }

      visited[next] = false;
    }
  }

  solve(0, 1);

  return {
    minCost: bestCost,
    path: bestPath,
    nodesVisited,
    pruned,
  };
}

// Alternative approach: Brute Force TSP (checks all (n - 1)! permutations)
function tspBruteForce(costMatrix) {
  const n = costMatrix.length;
  if (n <= 1) {
    return { minCost: 0, path: n === 1 ? [0] : [], toursChecked: 1 };
  }

  let bestCost = Infinity;
  let bestPath = [];
  let toursChecked = 0;
  const remaining = [];
  for (let i = 1; i < n; i++) remaining.push(i);

  function permute(start) {
    if (start === remaining.length) {
      toursChecked++;
      let cost = costMatrix[0][remaining[0]];
      for (let i = 0; i < remaining.length - 1; i++) {
        cost += costMatrix[remaining[i]][remaining[i + 1]];
      }
      cost += costMatrix[remaining[remaining.length - 1]][0];

      if (cost < bestCost) {
        bestCost = cost;
        bestPath = [0, ...remaining, 0];
      }
      return;
    }

    for (let i = start; i < remaining.length; i++) {
      [remaining[start], remaining[i]] = [remaining[i], remaining[start]];
      permute(start + 1);
      [remaining[start], remaining[i]] = [remaining[i], remaining[start]];
    }
  }

  permute(0);
  return { minCost: bestCost, path: bestPath, toursChecked };
}

if (require.main === module) {
  console.log("=== Traveling Salesperson Problem (Branch-and-Bound) Demo ===\n");

  const graph = [
    [0, 10, 15, 20],
    [10, 0, 35, 25],
    [15, 35, 0, 30],
    [20, 25, 30, 0],
  ];

  const bnb = tspBranchAndBound(graph);
  const bf = tspBruteForce(graph);

  console.log("4-City Cost Matrix:");
  graph.forEach((r) => console.log("  " + r.map((v) => String(v).padStart(3)).join(" ")));
  console.log(`\nBranch-and-Bound -> Cost: ${bnb.minCost}, Path: ${bnb.path.join(" -> ")}, Nodes: ${bnb.nodesVisited}, Pruned: ${bnb.pruned}`);
  console.log(`Brute Force      -> Cost: ${bf.minCost}, Path: ${bf.path.join(" -> ")}, Tours: ${bf.toursChecked}`);

  console.log("\n--- Test Case Summary ---");
  const fiveCity = [
    [0, 12, 10, 19, 8],
    [12, 0, 3, 7, 2],
    [10, 3, 0, 6, 20],
    [19, 7, 6, 0, 4],
    [8, 2, 20, 4, 0],
  ];
  const tests = [
    { name: "Normal 4-city symmetric graph", m: graph, exp: 80 },
    { name: "Boundary 2-city graph", m: [[0, 12], [12, 0]], exp: 24 },
    { name: "Boundary 1-city graph", m: [[0]], exp: 0 },
    { name: "Special 3-city triangle", m: [[0, 5, 9], [5, 0, 6], [9, 6, 0]], exp: 20 },
    { name: "5-city symmetric graph", m: fiveCity, exp: tspBruteForce(fiveCity).minCost },
    { name: "Special equal-weight 4-city graph", m: [[0, 7, 7, 7], [7, 0, 7, 7], [7, 7, 0, 7], [7, 7, 7, 0]], exp: 28 },
    { name: "Special asymmetric 4-city graph", m: [[0, 2, 9, 10], [1, 0, 6, 4], [15, 7, 0, 8], [6, 3, 12, 0]], exp: tspBruteForce([[0, 2, 9, 10], [1, 0, 6, 4], [15, 7, 0, 8], [6, 3, 12, 0]]).minCost },
  ];

  for (const t of tests) {
    const res = tspBranchAndBound(t.m);
    console.log(
      `${res.minCost === t.exp ? "PASS" : "FAIL"} | ${t.name} -> cost=${res.minCost} (expected ${t.exp}), path=${res.path.join("->")}`
    );
  }
}

module.exports = { tspBranchAndBound, tspBruteForce, computeLowerBound, cloneMatrix };
