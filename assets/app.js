/* Shared UI behavior for Monil Parganiha's DAA Portfolio */
(function () {
  // 1. Theme setup (Light warm paper default, Dark slate optional)
  const savedTheme = localStorage.getItem("monil-daa-theme");
  if (savedTheme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  }

  function updateThemeButtons() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.textContent = isDark ? "Light" : "Dark";
      btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    updateThemeButtons();

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        if (isDark) {
          document.documentElement.removeAttribute("data-theme");
          localStorage.setItem("monil-daa-theme", "light");
        } else {
          document.documentElement.setAttribute("data-theme", "dark");
          localStorage.setItem("monil-daa-theme", "dark");
        }
        updateThemeButtons();
      });
    });

    // 2. Mobile menu drawer
    const menuBtn = document.querySelector("[data-menu-toggle]");
    const topNav = document.querySelector(".top-nav");
    if (menuBtn && topNav) {
      menuBtn.addEventListener("click", () => {
        topNav.classList.toggle("open");
      });
    }

    // 3. Reading progress bar
    const progress = document.getElementById("progress-bar");
    if (progress) {
      window.addEventListener(
        "scroll",
        () => {
          const doc = document.documentElement;
          const total = doc.scrollHeight - doc.clientHeight;
          const pct = total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0;
          progress.style.width = pct.toFixed(1) + "%";
        },
        { passive: true }
      );
    }

    // 4. Copy code button
    document.querySelectorAll("[data-copy-target]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const targetId = btn.getAttribute("data-copy-target");
        const el = document.getElementById(targetId);
        if (!el) return;
        const text = el.textContent;
        const orig = btn.textContent;
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = "Copied!";
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
          btn.textContent = "Copied!";
        }
        setTimeout(() => (btn.textContent = orig), 1500);
      });
    });

    // 5. Expand / collapse long code blocks
    document.querySelectorAll("[data-expand-card]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = document.getElementById(btn.getAttribute("data-expand-card"));
        if (!card) return;
        const expanded = card.classList.toggle("expanded");
        btn.textContent = expanded ? "Collapse" : "Expand";
      });
    });

    // 6. Active TOC highlight on scroll
    const tocLinks = Array.from(document.querySelectorAll(".toc-list a[href^='#']"));
    if (tocLinks.length > 0 && "IntersectionObserver" in window) {
      const sections = tocLinks
        .map((a) => document.querySelector(a.getAttribute("href")))
        .filter(Boolean);
      const map = new Map();
      tocLinks.forEach((a) => map.set(a.getAttribute("href").slice(1), a));

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              tocLinks.forEach((l) => l.classList.remove("active"));
              const active = map.get(entry.target.id);
              if (active) active.classList.add("active");
            }
          });
        },
        { rootMargin: "-15% 0px -70% 0px" }
      );
      sections.forEach((s) => observer.observe(s));
    }
  });
})();
