/* Live interactive browser demos for all 6 DAA Lab pages */
window.DAADemos = (function () {
  // 1. Strassen 2x2 step-by-step demo
  function runStrassen2x2() {
    const g = (id) => Number(document.getElementById(id).value || 0);
    const a = g("sa00"), b = g("sa01"), c = g("sa10"), d = g("sa11");
    const e = g("sb00"), f = g("sb01"), gv = g("sb10"), h = g("sb11");

    const M1 = (a + d) * (e + h);
    const M2 = (c + d) * e;
    const M3 = a * (f - h);
    const M4 = d * (gv - e);
    const M5 = (a + b) * h;
    const M6 = (c - a) * (e + f);
    const M7 = (b - d) * (gv + h);

    const C11 = M1 + M4 - M5 + M7;
    const C12 = M3 + M5;
    const C21 = M2 + M4;
    const C22 = M1 - M2 + M3 + M6;

    const out = document.getElementById("strassen-demo-out");
    out.textContent =
      `7 Strassen Products:\n` +
      `  M1 = (${a}+${d})*(${e}+${h}) = ${M1}\n` +
      `  M2 = (${c}+${d})*${e} = ${M2}\n` +
      `  M3 = ${a}*(${f}-${h}) = ${M3}\n` +
      `  M4 = ${d}*(${gv}-${e}) = ${M4}\n` +
      `  M5 = (${a}+${b})*${h} = ${M5}\n` +
      `  M6 = (${c}-${a})*(${e}+${f}) = ${M6}\n` +
      `  M7 = (${b}-${d})*(${gv}+${h}) = ${M7}\n\n` +
      `Result Matrix C = A x B:\n` +
      `  [ ${String(C11).padStart(5)}  ${String(C12).padStart(5)} ]\n` +
      `  [ ${String(C21).padStart(5)}  ${String(C22).padStart(5)} ]`;
  }

  // 2. Combinatorial generator demo
  function runCombinatorial() {
    const raw = document.getElementById("comb-items").value.trim();
    const items = raw.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 5);
    const k = Math.max(0, Math.min(items.length, Number(document.getElementById("comb-k").value || 0)));
    const out = document.getElementById("comb-demo-out");
    if (items.length === 0) {
      out.textContent = "Please enter up to 5 comma-separated items (e.g., A,B,C).";
      return;
    }

    const perms = [];
    const arr = [...items];
    (function p(start) {
      if (start === arr.length) { perms.push(arr.join("")); return; }
      for (let i = start; i < arr.length; i++) {
        [arr[start], arr[i]] = [arr[i], arr[start]];
        p(start + 1);
        [arr[start], arr[i]] = [arr[i], arr[start]];
      }
    })(0);

    const combs = [];
    const cur = [];
    (function c(start) {
      if (cur.length === k) { combs.push("{" + cur.join(",") + "}"); return; }
      for (let i = start; i <= items.length - (k - cur.length); i++) {
        cur.push(items[i]); c(i + 1); cur.pop();
      }
    })(0);

    const subs = [];
    for (let mask = 0; mask < (1 << items.length); mask++) {
      const s = [];
      for (let i = 0; i < items.length; i++) if (mask & (1 << i)) s.push(items[i]);
      subs.push("{" + s.join(",") + "}");
    }

    out.textContent =
      `Items (${items.length}): [${items.join(", ")}]\n` +
      `Permutations (${perms.length}): ${perms.slice(0, 30).join(", ")}${perms.length > 30 ? " ... (showing first 30)" : ""}\n` +
      `Combinations k=${k} (${combs.length}): ${combs.join(", ")}\n` +
      `Subsets (${subs.length}): ${subs.join(", ")}`;
  }

  // 3. Topological sort demo
  function runTopoSort() {
    const V = Math.max(1, Math.min(12, Number(document.getElementById("topo-v").value || 6)));
    const edgeText = document.getElementById("topo-edges").value.trim();
    const out = document.getElementById("topo-demo-out");
    const edges = [];
    if (edgeText) {
      for (const pair of edgeText.split(",")) {
        const m = pair.trim().split(/->|-|:/);
        if (m.length !== 2) continue;
        const u = Number(m[0].trim()), v = Number(m[1].trim());
        if (Number.isInteger(u) && Number.isInteger(v) && u >= 0 && u < V && v >= 0 && v < V) {
          edges.push([u, v]);
        }
      }
    }
    const adj = Array.from({ length: V }, () => []);
    edges.forEach(([u, v]) => adj[u].push(v));
    const state = new Array(V).fill(0);
    const stack = [];
    let hasCycle = false;

    function dfs(u) {
      if (hasCycle) return;
      state[u] = 1;
      for (const v of adj[u]) {
        if (state[v] === 1) { hasCycle = true; return; }
        if (state[v] === 0) dfs(v);
      }
      state[u] = 2;
      stack.push(u);
    }

    for (let i = 0; i < V; i++) if (state[i] === 0) dfs(i);

    if (hasCycle) {
      out.textContent = "Cycle detected! This graph is NOT a DAG, so no topological order exists.";
    } else {
      const order = stack.reverse();
      out.textContent =
        `Valid DAG with ${V} vertices and ${edges.length} edges.\n` +
        `DFS Topological Order: ${order.join(" -> ")}`;
    }
  }

  // 4. Interactive Skip List demo
  let demoSkip = null;
  class DemoSkip {
    constructor(maxLevel = 5, p = 0.5) {
      this.maxLevel = maxLevel;
      this.p = p;
      this.level = 0;
      this.header = { val: -Infinity, fwd: new Array(maxLevel + 1).fill(null) };
    }
    randLvl() {
      let l = 0;
      while (Math.random() < this.p && l < this.maxLevel) l++;
      return l;
    }
    insert(val) {
      const upd = new Array(this.maxLevel + 1).fill(null);
      let c = this.header;
      for (let i = this.level; i >= 0; i--) {
        while (c.fwd[i] && c.fwd[i].val < val) c = c.fwd[i];
        upd[i] = c;
      }
      c = c.fwd[0];
      if (c && c.val === val) return false;
      const nl = this.randLvl();
      if (nl > this.level) {
        for (let i = this.level + 1; i <= nl; i++) upd[i] = this.header;
        this.level = nl;
      }
      const node = { val, fwd: new Array(nl + 1).fill(null) };
      for (let i = 0; i <= nl; i++) {
        node.fwd[i] = upd[i].fwd[i];
        upd[i].fwd[i] = node;
      }
      return true;
    }
    search(val) {
      let c = this.header;
      let steps = 0;
      for (let i = this.level; i >= 0; i--) {
        while (c.fwd[i] && c.fwd[i].val < val) { c = c.fwd[i]; steps++; }
      }
      c = c.fwd[0];
      steps++;
      return { found: !!(c && c.val === val), steps };
    }
    remove(val) {
      const upd = new Array(this.maxLevel + 1).fill(null);
      let c = this.header;
      for (let i = this.level; i >= 0; i--) {
        while (c.fwd[i] && c.fwd[i].val < val) c = c.fwd[i];
        upd[i] = c;
      }
      c = c.fwd[0];
      if (!c || c.val !== val) return false;
      for (let i = 0; i <= this.level; i++) {
        if (upd[i].fwd[i] !== c) break;
        upd[i].fwd[i] = c.fwd[i];
      }
      while (this.level > 0 && !this.header.fwd[this.level]) this.level--;
      return true;
    }
    render(msg) {
      const box = document.getElementById("skip-demo-out");
      if (!box) return;
      let html = msg ? `<div style="margin-bottom:0.55rem;font-weight:700;color:var(--accent);">${msg}</div>` : "";
      for (let i = this.level; i >= 0; i--) {
        const vals = [];
        let c = this.header.fwd[i];
        while (c) { vals.push(c.val); c = c.fwd[i]; }
        html += `<div class="skip-lane"><span class="skip-lvl-tag">Lvl ${i}</span><span class="skip-node skip-head">HEAD</span>` +
          vals.map((v) => ` → <span class="skip-node">${v}</span>`).join("") +
          ` → <span style="color:var(--text-muted)">NULL</span></div>`;
      }
      box.innerHTML = html;
    }
  }

  function initSkipDemo() {
    demoSkip = new DemoSkip();
    [3, 7, 12, 19, 25].forEach((v) => demoSkip.insert(v));
    demoSkip.render("Ready! Initialized with [3, 7, 12, 19, 25].");
  }
  function skipAction(op) {
    if (!demoSkip) initSkipDemo();
    const val = Number(document.getElementById("skip-val").value);
    if (!Number.isFinite(val)) return;
    if (op === "insert") {
      const ok = demoSkip.insert(val);
      demoSkip.render(ok ? `Inserted ${val}.` : `${val} is already in the Skip List.`);
    } else if (op === "search") {
      const r = demoSkip.search(val);
      demoSkip.render(`Search ${val}: ${r.found ? "FOUND" : "NOT FOUND"} in ${r.steps} comparison step(s).`);
    } else if (op === "delete") {
      const ok = demoSkip.remove(val);
      demoSkip.render(ok ? `Deleted ${val}.` : `${val} was not found.`);
    }
  }

  // 5. Boyer-Moore interactive demo
  function runBoyerMoore() {
    const text = document.getElementById("bm-text").value;
    const pat = document.getElementById("bm-pat").value;
    const out = document.getElementById("bm-demo-out");
    if (!pat || pat.length > text.length) {
      out.textContent = "Pattern is empty or longer than text. Matches: []";
      return;
    }

    const bad = new Map();
    for (let i = 0; i < pat.length; i++) bad.set(pat[i], i);

    const matches = [];
    let bmComp = 0;
    let s = 0;
    const log = [];
    while (s <= text.length - pat.length) {
      let j = pat.length - 1;
      while (j >= 0) {
        bmComp++;
        if (pat[j] === text[s + j]) j--;
        else break;
      }
      if (j < 0) {
        matches.push(s);
        log.push(`  shift ${s}: FULL MATCH!`);
        s += 1;
      } else {
        const last = bad.has(text[s + j]) ? bad.get(text[s + j]) : -1;
        const jump = Math.max(1, j - last);
        log.push(`  shift ${s}: mismatch '${text[s + j]}' vs '${pat[j]}' -> jump +${jump}`);
        s += jump;
      }
    }

    let bfComp = 0;
    for (let i = 0; i <= text.length - pat.length; i++) {
      let j = 0;
      while (j < pat.length) { bfComp++; if (text[i + j] === pat[j]) j++; else break; }
    }

    out.textContent =
      `Matches at index: [${matches.join(", ")}]\n` +
      `Boyer-Moore comparisons (bad-char): ${bmComp}\n` +
      `Brute Force comparisons           : ${bfComp}\n\n` +
      `Alignment Trace (first 8 steps):\n${log.slice(0, 8).join("\n")}${log.length > 8 ? "\n  ..." : ""}`;
  }

  // 6. TSP preset switcher demo
  function runTSP() {
    const preset = document.getElementById("tsp-preset").value;
    const presets = {
      classic4: [
        [0, 10, 15, 20],
        [10, 0, 35, 25],
        [15, 35, 0, 30],
        [20, 25, 30, 0],
      ],
      delivery5: [
        [0, 12, 10, 19, 8],
        [12, 0, 3, 7, 2],
        [10, 3, 0, 6, 20],
        [19, 7, 6, 0, 4],
        [8, 2, 20, 4, 0],
      ],
      asym4: [
        [0, 2, 9, 10],
        [1, 0, 6, 4],
        [15, 7, 0, 8],
        [6, 3, 12, 0],
      ],
    };
    const M = presets[preset] || presets.classic4;
    const n = M.length;

    function bound(visited, cur, w) {
      let b = w;
      let m1 = Infinity;
      for (let v = 0; v < n; v++) if (!visited[v] && M[cur][v] < m1) m1 = M[cur][v];
      b += m1;
      for (let u = 0; u < n; u++) {
        if (visited[u]) continue;
        let mu = Infinity;
        for (let v = 0; v < n; v++) if (v !== u && (v === 0 || !visited[v]) && M[u][v] < mu) mu = M[u][v];
        b += mu;
      }
      return b;
    }

    let bestCost = Infinity, bestPath = [], nodes = 0, pruned = 0;
    const visited = new Array(n).fill(false); visited[0] = true;
    const path = [0];
    function solve(w, lvl) {
      nodes++;
      if (lvl === n) {
        const tot = w + M[path[n - 1]][0];
        if (tot < bestCost) { bestCost = tot; bestPath = [...path, 0]; }
        return;
      }
      const from = path[lvl - 1];
      const cands = [];
      for (let v = 1; v < n; v++) if (!visited[v]) cands.push([v, M[from][v]]);
      cands.sort((a, b) => a[1] - b[1]);
      for (const [next, cost] of cands) {
        visited[next] = true; path.push(next);
        const lb = lvl + 1 === n ? w + cost + M[next][0] : bound(visited, next, w + cost);
        if (lb < bestCost) solve(w + cost, lvl + 1);
        else pruned++;
        path.pop(); visited[next] = false;
      }
    }
    solve(0, 1);

    let tours = 1;
    for (let i = 2; i < n; i++) tours *= i;
    document.getElementById("tsp-demo-out").textContent =
      `Cities: ${n}\n` +
      `Optimal Tour: ${bestPath.join(" -> ")}\n` +
      `Minimum Cost: ${bestCost}\n` +
      `Branch-and-Bound nodes visited: ${nodes} (pruned ${pruned} branches)\n` +
      `Brute Force tours required    : ${tours}`;
  }

  return { runStrassen2x2, runCombinatorial, runTopoSort, initSkipDemo, skipAction, runBoyerMoore, runTSP };
})();
