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
