{
  // Binary tree data structure
  class Node {
    constructor(value) {
      this.value = value;
      this.left = null;
      this.right = null;
      this.x = 0; // for layout
      this.y = 0;
    }
  }

  class BinarySearchTree {
    constructor() {
      this.root = null;
    }
    insert(value) {
      const v = value;
      if (this.root == null) {
        this.root = new Node(v);
        return true;
      }
      let cur = this.root;
      while (true) {
        if (v === cur.value) return false; // no duplicates
        if (v < cur.value) {
          if (!cur.left) {
            cur.left = new Node(v);
            return true;
          }
          cur = cur.left;
        } else {
          if (!cur.right) {
            cur.right = new Node(v);
            return true;
          }
          cur = cur.right;
        }
      }
    }
    delete(value) {
      const removeNode = (node, val) => {
        if (!node) return null;
        if (val === node.value) {
          // no children
          if (!node.left && !node.right) return null;
          // single child
          if (!node.left) return node.right;
          if (!node.right) return node.left;
          // two children: replace with min from right
          let temp = node.right;
          while (temp.left) temp = temp.left;
          node.value = temp.value;
          node.right = removeNode(node.right, temp.value);
          return node;
        } else if (val < node.value) {
          node.left = removeNode(node.left, val);
          return node;
        } else {
          node.right = removeNode(node.right, val);
          return node;
        }
      };
      const before = this.countNodes();
      this.root = removeNode(this.root, value);
      return this.countNodes() < before;
    }
    find(value) {
      let cur = this.root;
      while (cur) {
        if (cur.value === value) return cur;
        cur = value < cur.value ? cur.left : cur.right;
      }
      return null;
    }
    countNodes() {
      let n = 0;
      const dfs = (r) => {
        if (!r) return;
        n++;
        dfs(r.left);
        dfs(r.right);
      };
      dfs(this.root);
      return n;
    }
    depth() {
      const depthRec = (n) => {
        if (!n) return 0;
        return 1 + Math.max(depthRec(n.left), depthRec(n.right));
      };
      return depthRec(this.root);
    }
  }

  // Layout algorithm: inorder x positions, depth -> y
  function layoutTree(root, width = 1000, levelHeight = 100) {
    let xCounter = 0;
    const assign = (node, depth) => {
      if (!node) return;
      assign(node.left, depth + 1);
      node.x = ++xCounter; // 1..n
      node.y = depth;
      assign(node.right, depth + 1);
    };
    assign(root, 0);
    // after inorder positions, scale x to width
    const n = xCounter || 1;
    const gap = width / (n + 1);
    const nodes = [];
    const collect = (node) => {
      if (!node) return;
      collect(node.left);
      nodes.push(node);
      collect(node.right);
    };
    collect(root);
    nodes.forEach((nd) => {
      nd.svgX = nd.x * gap;
      nd.svgY = nd.y * levelHeight + 60;
    });
  }

  // SVG rendering
  const svg = document.getElementById("treeSvg");
  const state = {
    bst: new BinarySearchTree(),
    animSpeed: 400,
    autoLayout: true,
  };

  function clearSvg() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
  }

  function render() {
    clearSvg();
    const root = state.bst.root;
    if (!root) return;
    layoutTree(root, 960, 90);
    // draw edges first
    const edges = [];
    const nodes = [];
    const walk = (n) => {
      if (!n) return;
      nodes.push(n);
      if (n.left) edges.push([n, n.left]);
      if (n.right) edges.push([n, n.right]);
      walk(n.left);
      walk(n.right);
    };
    walk(root);

    // edges
    edges.forEach(([p, c]) => {
      const line = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "line"
      );
      line.setAttribute("x1", p.svgX);
      line.setAttribute("y1", p.svgY);
      line.setAttribute("x2", c.svgX);
      line.setAttribute("y2", c.svgY);
      line.setAttribute("stroke", "#94a3b8");
      line.classList.add("edge-line");
      svg.appendChild(line);
    });

    // nodes
    nodes.forEach((n) => {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("transform", `translate(${n.svgX}, ${n.svgY})`);
      g.style.cursor = "pointer";
      // circle
      const circle = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "circle"
      );
      circle.setAttribute("r", 20);
      circle.setAttribute("fill", "#eef2ff");
      circle.setAttribute("stroke", "#6366f1");
      circle.classList.add("node-circle");
      g.appendChild(circle);
      // text
      const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("y", 6);
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("font-size", "12");
      t.classList.add("node-text");
      t.textContent = n.value;
      g.appendChild(t);

      // click handler highlight
      g.addEventListener("click", (ev) => {
        ev.stopPropagation();
        highlightNode(n);
        document.getElementById(
          "lastAction"
        ).textContent = `Clicked node ${n.value}`;
      });

      svg.appendChild(g);
    });

    document.getElementById("nodeCount").textContent = state.bst.countNodes();
    document.getElementById("treeDepth").textContent = state.bst.depth();
  }

  function highlightNode(node) {
    // find node circle element by scanning svg groups and matching text
    const groups = Array.from(svg.querySelectorAll("g"));
    groups.forEach((g) => {
      g.querySelector("circle").setAttribute("r", 20);
      g.querySelector("circle").setAttribute("fill", "#eef2ff");
    });
    for (const g of groups) {
      const txt = g.querySelector("text").textContent;
      if (txt == node.value) {
        const c = g.querySelector("circle");
        c.setAttribute("r", 26);
        c.setAttribute("fill", "#fff7ed");
        break;
      }
    }
  }

  // Traversals and animation
  function inorder(node, arr) {
    if (!node) return;
    inorder(node.left, arr);
    arr.push(node);
    inorder(node.right, arr);
  }
  function preorder(node, arr) {
    if (!node) return;
    arr.push(node);
    preorder(node.left, arr);
    preorder(node.right, arr);
  }
  function postorder(node, arr) {
    if (!node) return;
    postorder(node.left, arr);
    postorder(node.right, arr);
    arr.push(node);
  }
  function bfs(node, arr) {
    if (!node) return;
    const q = [node];
    while (q.length) {
      const n = q.shift();
      arr.push(n);
      if (n.left) q.push(n.left);
      if (n.right) q.push(n.right);
    }
  }

  async function animateTraversal(type) {
    if (!state.bst.root) return;
    const arr = [];
    if (type === "inorder") inorder(state.bst.root, arr);
    else if (type === "preorder") preorder(state.bst.root, arr);
    else if (type === "postorder") postorder(state.bst.root, arr);
    else if (type === "bfs") bfs(state.bst.root, arr);
    const speed = Math.max(
      80,
      parseInt(document.getElementById("speedRange").value)
    );
    for (const node of arr) {
      highlightNode(node);
      document.getElementById(
        "lastAction"
      ).textContent = `Visiting ${node.value}`;
      await new Promise((r) => setTimeout(r, speed));
    }
    document.getElementById(
      "lastAction"
    ).textContent = `Traversal ${type} finished`;
    // restore visuals
    setTimeout(() => {
      render();
    }, 200);
  }

  // UI wiring
  document.getElementById("insertBtn").addEventListener("click", () => {
    const v = document.getElementById("valueInput").value.trim();
    if (!v) return;
    const num = isNaN(Number(v)) ? v : Number(v);
    const ok = state.bst.insert(num);
    document.getElementById("lastAction").textContent = ok
      ? `Inserted ${num}`
      : `Value ${num} already exists`;
    render();
  });

  document.getElementById("deleteBtn").addEventListener("click", () => {
    const v = document.getElementById("valueInput").value.trim();
    if (!v) return;
    const num = isNaN(Number(v)) ? v : Number(v);
    const ok = state.bst.delete(num);
    document.getElementById("lastAction").textContent = ok
      ? `Deleted ${num}`
      : `Value ${num} not found`;
    render();
  });

  document.getElementById("randomBtn").addEventListener("click", () => {
    // generate a random BST with 7-15 nodes
    const n = Math.floor(Math.random() * 9) + 6;
    state.bst = new BinarySearchTree();
    const set = new Set();
    while (set.size < n) {
      set.add(Math.floor(Math.random() * 99));
    }
    Array.from(set).forEach((x) => state.bst.insert(x));
    document.getElementById(
      "lastAction"
    ).textContent = `Generated random tree (${n} nodes)`;
    render();
  });

  document.querySelectorAll(".traversalBtn").forEach((b) =>
    b.addEventListener("click", (e) => {
      animateTraversal(e.currentTarget.dataset.type);
    })
  );
  document.getElementById("autoLayout").addEventListener("change", (e) => {
    state.autoLayout = e.target.checked;
    render();
  });
  document.getElementById("speedRange").addEventListener("input", (e) => {
    state.animSpeed = parseInt(e.target.value);
  });

  // initial sample tree
  (function seed() {
    [50, 30, 70, 20, 40, 60, 80].forEach((x) => state.bst.insert(x));
    render();
  })();

  // Make SVG responsive to container size: update viewBox width according to node extents
  function fitViewBox() {
    const count = state.bst.countNodes();
    if (count === 0) return;
    // recompute layout to know extents
    layoutTree(state.bst.root, 960, 90);
    // compute min/max
    let mins = 1e9,
      maxs = 0;
    const walk = (n) => {
      if (!n) return;
      mins = Math.min(mins, n.svgX);
      maxs = Math.max(maxs, n.svgX);
      walk(n.left);
      walk(n.right);
    };
    walk(state.bst.root);
    const padding = 80;
    const width = Math.max(600, maxs - mins + padding * 2);
    const height = (state.bst.depth() + 1) * 90 + 120;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  }

  // re-render with fit
  function render() {
    clearSvg();
    if (!state.bst.root) return;
    // layout
    layoutTree(state.bst.root, 960, 90);
    // if autoLayout, fit view
    if (state.autoLayout) fitViewBox();
    // draw edges and nodes (reuse previous render code)
    const root = state.bst.root;
    const edges = [];
    const nodes = [];
    const walk = (n) => {
      if (!n) return;
      nodes.push(n);
      if (n.left) edges.push([n, n.left]);
      if (n.right) edges.push([n, n.right]);
      walk(n.left);
      walk(n.right);
    };
    walk(root);

    edges.forEach(([p, c]) => {
      const line = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "line"
      );
      line.setAttribute("x1", p.svgX);
      line.setAttribute("y1", p.svgY);
      line.setAttribute("x2", c.svgX);
      line.setAttribute("y2", c.svgY);
      line.setAttribute("stroke", "#cbd5e1");
      line.classList.add("edge-line");
      svg.appendChild(line);
    });

    nodes.forEach((n) => {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("transform", `translate(${n.svgX}, ${n.svgY})`);
      g.style.cursor = "pointer";
      const circle = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "circle"
      );
      circle.setAttribute("r", 22);
      circle.setAttribute("fill", "#eef2ff");
      circle.setAttribute("stroke", "#6366f1");
      circle.classList.add("node-circle");
      g.appendChild(circle);
      const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("y", 6);
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("font-size", "12");
      t.classList.add("node-text");
      t.textContent = n.value;
      g.appendChild(t);
      g.addEventListener("click", (ev) => {
        ev.stopPropagation();
        highlightNode(n);
        document.getElementById(
          "lastAction"
        ).textContent = `Clicked node ${n.value}`;
      });
      svg.appendChild(g);
    });

    document.getElementById("nodeCount").textContent = state.bst.countNodes();
    document.getElementById("treeDepth").textContent = state.bst.depth();
  }

  // zoom support (wheel)
  (function addZoom() {
    let scale = 1;
    const wrap = document.getElementById("svgWrap");
    wrap.addEventListener(
      "wheel",
      (e) => {
        if (!e.ctrlKey && !e.shiftKey) {
          e.preventDefault();
          const delta = e.deltaY > 0 ? 0.9 : 1.1;
          scale *= delta;
          scale = Math.min(3, Math.max(0.4, scale));
          svg.style.transform = `scale(${scale})`;
          svg.style.transformOrigin = "50% 0%";
        }
      },
      { passive: false }
    );
    // basic pinch support on mobile
    let lastDist = null;
    wrap.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length == 2) {
          e.preventDefault();
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          if (lastDist) {
            const delta = d / lastDist;
            scale *= delta;
            scale = Math.min(3, Math.max(0.4, scale));
            svg.style.transform = `scale(${scale})`;
            svg.style.transformOrigin = "50% 0%";
          }
          lastDist = d;
        }
      },
      { passive: false }
    );
    wrap.addEventListener("touchend", () => {
      lastDist = null;
    });
  })();

  // reset selection when clicking empty area
  svg.addEventListener("click", () => {
    render();
    document.getElementById("lastAction").textContent = "Canvas clicked";
  });

  // Keyboard: Enter to insert
  document.getElementById("valueInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      document.getElementById("insertBtn").click();
    }
  });

  // initial render called earlier by seed
}
