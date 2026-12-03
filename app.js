(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // menu mobile
  var burger = document.getElementById("burger"), nav = document.getElementById("nav");
  if (burger && nav) {
    var close = function () { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); };
    burger.addEventListener("click", function () {
      var o = !nav.classList.contains("open");
      nav.classList.toggle("open", o); burger.setAttribute("aria-expanded", String(o));
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    nav.addEventListener("click", function (e) { if (e.target.tagName === "A") close(); });
  }

  // vidéo d'ouverture : lecture muette en boucle, sauf si le visiteur préfère moins d'animations
  var hv = document.getElementById("herovid");
  if (hv && !reduce) { var p = hv.play(); if (p && p.catch) p.catch(function () {}); }

  // extraits : une seule vidéo à la fois, lancée par un clic
  var current = null;
  function playIn(box, src) {
    if (current) { current.pause(); }
    var v = box.querySelector("video");
    if (!v) {
      v = document.createElement("video");
      v.src = src; v.controls = true; v.playsInline = true; v.preload = "auto";
      v.setAttribute("playsinline", "");
      var img = box.querySelector("img"); if (img) v.poster = img.getAttribute("src");
      var pl = box.querySelector(".play"); if (pl) pl.remove();
      box.appendChild(v);
    }
    current = v;
    var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-video]");
    if (!t) return;
    var box = t.classList.contains("vbtn") ? t : t.closest(".vcard").querySelector(".vbtn");
    if (!box) return;
    if (box.querySelector("video") && t.classList.contains("vbtn")) return; // les commandes de la vidéo prennent le relais
    playIn(box, t.getAttribute("data-video"));
  });

  // filtres des sujets (aussi via l'adresse sujets.html?r=nature)
  var chips = document.querySelectorAll(".chip"), topics = document.querySelectorAll("#topics .topic"), empty = document.getElementById("empty");
  function apply(f) {
    var n = 0;
    chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-f") === f)); });
    topics.forEach(function (t) {
      var ok = f === "tous" || (" " + t.getAttribute("data-r") + " ").indexOf(" " + f + " ") > -1;
      t.hidden = !ok; if (ok) n++;
    });
    if (empty) empty.hidden = n > 0;
  }
  if (chips.length) {
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        var f = c.getAttribute("data-f"); apply(f);
        try { history.replaceState(null, "", f === "tous" ? location.pathname : "?r=" + f); } catch (x) {}
      });
    });
    var m = /[?&]r=([a-z]+)/.exec(location.search);
    var valid = m && Array.prototype.some.call(chips, function (c) { return c.getAttribute("data-f") === m[1]; });
    apply(valid ? m[1] : "tous");
  }
})();
