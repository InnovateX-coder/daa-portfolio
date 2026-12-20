/**
 * Algorithm : Skip List (Insert, Search, Delete) vs. Unbalanced Binary Search Tree
 * Student   : Monil Parganiha | Roll No.: 547 | USN: 01FE25BCS365
 * Course    : Design and Analysis of Algorithms Lab (Semester III)
 * Run       : node code/skip-list.js
 */

class SkipNode {
  constructor(value, level) {
    this.value = value;
    // Array of forward pointers from level 0 up to 'level'
    this.forward = new Array(level + 1).fill(null);
  }
}

class SkipList {
  constructor(maxLevel = 16, p = 0.5) {
    this.maxLevel = maxLevel;
    this.p = p;
    this.level = 0; // current highest level in use
    this.header = new SkipNode(-Infinity, maxLevel);
  }

  // Flip a fair coin to choose node height
  randomLevel() {
    let lvl = 0;
    while (Math.random() < this.p && lvl < this.maxLevel) {
      lvl++;
    }
    return lvl;
  }

  // Search for a value starting from the top-left express lane
  search(target) {
    let current = this.header;
    for (let i = this.level; i >= 0; i--) {
      while (current.forward[i] !== null && current.forward[i].value < target) {
        current = current.forward[i];
      }
    }
    current = current.forward[0];
    return current !== null && current.value === target;
  }

  // Insert a new value (ignores duplicates to keep set unique)
  insert(value) {
    const update = new Array(this.maxLevel + 1).fill(null);
    let current = this.header;

    for (let i = this.level; i >= 0; i--) {
      while (current.forward[i] !== null && current.forward[i].value < value) {
        current = current.forward[i];
      }
      update[i] = current;
    }

    current = current.forward[0];
    if (current !== null && current.value === value) {
      return false; // duplicate value
    }

    const newLevel = this.randomLevel();
    if (newLevel > this.level) {
      for (let i = this.level + 1; i <= newLevel; i++) {
        update[i] = this.header;
      }
      this.level = newLevel;
    }

    const newNode = new SkipNode(value, newLevel);
    for (let i = 0; i <= newLevel; i++) {
      newNode.forward[i] = update[i].forward[i];
      update[i].forward[i] = newNode;
    }
    return true;
  }

  // Delete a value if it exists
  delete(value) {
    const update = new Array(this.maxLevel + 1).fill(null);
    let current = this.header;

    for (let i = this.level; i >= 0; i--) {
      while (current.forward[i] !== null && current.forward[i].value < value) {
        current = current.forward[i];
      }
      update[i] = current;
    }

    current = current.forward[0];
    if (current === null || current.value !== value) {
      return false; // value not found
    }

    for (let i = 0; i <= this.level; i++) {
      if (update[i].forward[i] !== current) break;
      update[i].forward[i] = current.forward[i];
    }

    // Remove empty top levels
    while (this.level > 0 && this.header.forward[this.level] === null) {
      this.level--;
    }
    return true;
  }

  // Return all levels as readable arrays (for visualization)
  snapshot() {
    const levels = [];
    for (let i = this.level; i >= 0; i--) {
      const row = [];
      let curr = this.header.forward[i];
      while (curr !== null) {
        row.push(curr.value);
        curr = curr.forward[i];
      }
      levels.push({ level: i, values: row });
    }
    return levels;
  }
}

// Comparison structure: Simple Binary Search Tree (iterative to avoid stack overflow on sorted data)
class BSTNode {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
  }
}

class BinarySearchTree {
  constructor() {
    this.root = null;
  }

  insert(value) {
    if (this.root === null) {
      this.root = new BSTNode(value);
      return true;
    }
    let curr = this.root;
    while (true) {
      if (value === curr.value) return false;
      if (value < curr.value) {
        if (curr.left === null) {
          curr.left = new BSTNode(value);
          return true;
        }
        curr = curr.left;
      } else {
        if (curr.right === null) {
          curr.right = new BSTNode(value);
          return true;
        }
        curr = curr.right;
      }
    }
  }

  search(target) {
    let curr = this.root;
    while (curr !== null) {
      if (target === curr.value) return true;
      curr = target < curr.value ? curr.left : curr.right;
    }
    return false;
  }
}

if (require.main === module) {
  console.log("=== Skip List Demo ===\n");
  const list = new SkipList();
  const sample = [3, 6, 7, 9, 12, 19, 21, 25];
  sample.forEach((v) => list.insert(v));

  console.log("Inserted:", sample.join(", "));
  for (const row of list.snapshot()) {
    console.log(`Level ${row.level}: HEAD -> ${row.values.join(" -> ")} -> NULL`);
  }

  console.log("\nSearch 19:", list.search(19));
  console.log("Search 15:", list.search(15));
  console.log("Delete 12:", list.delete(12));
  console.log("Search 12 after delete:", list.search(12));

  console.log("\n--- Test Case Summary ---");
  const sl = new SkipList();
  const checks = [
    ["Boundary search on empty list", sl.search(10), false],
    ["Boundary delete on empty list", sl.delete(10), false],
    ["Insert 10", sl.insert(10), true],
    ["Duplicate insert 10 rejected", sl.insert(10), false],
    ["Insert negative -5", sl.insert(-5), true],
    ["Insert 30", sl.insert(30), true],
    ["Search existing -5", sl.search(-5), true],
    ["Search missing 20", sl.search(20), false],
    ["Delete existing 10", sl.delete(10), true],
    ["Search deleted 10", sl.search(10), false],
  ];

  for (const [label, actual, expected] of checks) {
    console.log(`${actual === expected ? "PASS" : "FAIL"} | ${label} -> expected ${expected}, got ${actual}`);
  }
}

module.exports = { SkipList, BinarySearchTree };
