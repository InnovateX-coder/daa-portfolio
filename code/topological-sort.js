/**
 * Algorithm : Topological Sorting using DFS (with Kahn's BFS for comparison)
 * Student   : Monil Parganiha | Roll No.: 547 | USN: 01FE25BCS365
 * Course    : Design and Analysis of Algorithms Lab (Semester III)
 * Run       : node code/topological-sort.js
 */

// Build adjacency list from vertex count V and directed edge list [[u, v], ...]
function buildGraph(V, edges) {
  const adj = Array.from({ length: V }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
  }
  return adj;
}

/**
 * DFS-based Topological Sort
 * Color states:
 *   0 = unvisited
 *   1 = currently visiting (in recursion stack -> cycle if seen again!)
 *   2 = completely visited (pushed to stack)
 */
function topologicalSortDFS(V, edges) {
  const adj = buildGraph(V, edges);
  const state = new Array(V).fill(0);
  const finishStack = [];
  let hasCycle = false;

  function dfs(u) {
    if (hasCycle) return;
    state[u] = 1; // mark node as visiting

    for (const v of adj[u]) {
      if (state[v] === 1) {
        // Back edge found! Graph is NOT a DAG.
        hasCycle = true;
        return;
      }
      if (state[v] === 0) {
        dfs(v);
      }
    }

    state[u] = 2; // mark node as done
    finishStack.push(u); // add after all its neighbors finish
  }

  for (let i = 0; i < V; i++) {
    if (state[i] === 0) {
      dfs(i);
    }
  }

  if (hasCycle) {
    return { hasCycle: true, order: [] };
  }
  return { hasCycle: false, order: finishStack.reverse() };
}

// Alternative approach: Kahn's Algorithm (BFS with in-degrees)
function topologicalSortKahn(V, edges) {
  const adj = buildGraph(V, edges);
  const inDegree = new Array(V).fill(0);

  for (const [, v] of edges) {
    inDegree[v]++;
  }

  // Start with all vertices that have 0 incoming edges
  const queue = [];
  for (let i = 0; i < V; i++) {
    if (inDegree[i] === 0) queue.push(i);
  }

  const order = [];
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    order.push(u);

    for (const v of adj[u]) {
      inDegree[v]--;
      if (inDegree[v] === 0) {
        queue.push(v);
      }
    }
  }

  if (order.length !== V) {
    return { hasCycle: true, order: [] };
  }
  return { hasCycle: false, order };
}

// Helper: verify that for every edge u -> v, u appears before v in order
function isValidTopoOrder(V, edges, order) {
  if (order.length !== V) return false;
  const pos = new Array(V);
  order.forEach((node, idx) => {
    pos[node] = idx;
  });
  return edges.every(([u, v]) => pos[u] < pos[v]);
}

if (require.main === module) {
  console.log("=== Topological Sorting using DFS Demo ===\n");

  // Classic 6-node course prerequisite DAG
  const V = 6;
  const edges = [
    [5, 2],
    [5, 0],
    [4, 0],
    [4, 1],
    [2, 3],
    [3, 1],
  ];

  const dfsRes = topologicalSortDFS(V, edges);
  const kahnRes = topologicalSortKahn(V, edges);

  console.log("Vertices:", V);
  console.log("Edges   :", edges.map(([u, v]) => `${u}->${v}`).join(", "));
  console.log("DFS Topo Order   :", dfsRes.order.join(" -> "));
  console.log("Kahn's Topo Order:", kahnRes.order.join(" -> "));
  console.log("Valid DFS Order? :", isValidTopoOrder(V, edges, dfsRes.order));

  console.log("\n--- Test Case Summary ---");
  const testCases = [
    { name: "Standard 6-node DAG", V: 6, edges, expectCycle: false },
    { name: "Linear chain (0->1->2->3)", V: 4, edges: [[0, 1], [1, 2], [2, 3]], expectCycle: false },
    { name: "Single node (no edges)", V: 1, edges: [], expectCycle: false },
    { name: "Disconnected DAG (no edges)", V: 4, edges: [], expectCycle: false },
    { name: "Cycle detected (0->1->2->0)", V: 3, edges: [[0, 1], [1, 2], [2, 0]], expectCycle: true },
    { name: "Self-loop (1->1)", V: 2, edges: [[1, 1]], expectCycle: true },
  ];

  for (const t of testCases) {
    const res = topologicalSortDFS(t.V, t.edges);
    const ok = t.expectCycle
      ? res.hasCycle
      : !res.hasCycle && isValidTopoOrder(t.V, t.edges, res.order);
    console.log(
      `${ok ? "PASS" : "FAIL"} | ${t.name} -> ${res.hasCycle ? "CYCLE DETECTED" : "[" + res.order.join(", ") + "]"}`
    );
  }
}

module.exports = { topologicalSortDFS, topologicalSortKahn, isValidTopoOrder };
