// Theme toggle. The pre-paint inline script in each page's <head> has already
// set data-theme from localStorage (falling back to the OS preference). This
// wires the footer button(s) and keeps the choice in localStorage.
(function () {
  function label(theme) {
    return theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  }

  function sync(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    var buttons = document.querySelectorAll(".theme-toggle");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-label", label(theme));
      buttons[i].setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    }
  }

  function wire() {
    var current = document.documentElement.getAttribute("data-theme") || "light";
    var buttons = document.querySelectorAll(".theme-toggle");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function () {
        var now = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        try { localStorage.setItem("theme", now); } catch (e) {}
        sync(now);
      });
    }
    sync(current);
  }

  if (document.readyState !== "loading") wire();
  else document.addEventListener("DOMContentLoaded", wire);
})();

// Mobile nav: inject a hamburger button + full-screen overlay that mirrors the
// header nav links. CSS (.nav-toggle / .nav-overlay) shows these only at the
// mobile breakpoint; here we just build the markup and wire the interactions.
(function () {
  function initMobileNav() {
    var header = document.querySelector(".site-header");
    var nav = header && header.querySelector(".nav");
    if (!header || !nav) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "nav-toggle";
    btn.setAttribute("aria-label", "Open menu");
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = "<span></span><span></span><span></span>";
    header.appendChild(btn);

    var overlay = document.createElement("nav");
    overlay.className = "nav-overlay";
    overlay.setAttribute("aria-label", "Primary");
    overlay.setAttribute("aria-hidden", "true");
    var links = nav.querySelectorAll("a");
    for (var i = 0; i < links.length; i++) {
      var src = links[i];
      var a = document.createElement("a");
      a.href = src.getAttribute("href") || "#";
      a.textContent = src.textContent;
      if (src.getAttribute("aria-current")) {
        a.setAttribute("aria-current", src.getAttribute("aria-current"));
      }
      overlay.appendChild(a);
    }
    document.body.appendChild(overlay);

    function open() {
      overlay.classList.add("is-open");
      btn.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      btn.setAttribute("aria-label", "Close menu");
      overlay.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
    function close() {
      overlay.classList.remove("is-open");
      btn.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", "Open menu");
      overlay.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    btn.addEventListener("click", function () {
      if (overlay.classList.contains("is-open")) close(); else open();
    });
    overlay.addEventListener("click", function (e) {
      if (e.target.tagName === "A") close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay.classList.contains("is-open")) close();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 640 && overlay.classList.contains("is-open")) close();
    });
  }

  if (document.readyState !== "loading") initMobileNav();
  else document.addEventListener("DOMContentLoaded", initMobileNav);
})();
