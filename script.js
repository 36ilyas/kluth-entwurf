(() => {
  "use strict";
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)");

  /* Hero: Wand streichen */
  const DUNKEL = "#14210f", HELL = "#f7faf3";
  const FARBEN = [
    ["Himmelblau", "#5CB4E3", DUNKEL],
    ["Wiesengrün", "#7DBA62", DUNKEL],
    ["Sonnengelb", "#F4C95D", DUNKEL],
    ["Terrakotta", "#E08B68", DUNKEL],
    ["Waldgrün", "#34502D", HELL],
    ["Putzweiß", "#EEF0E9", DUNKEL],
  ];
  const wand = document.querySelector(".wand");
  const bahnen = wand.querySelector(".bahnen");
  const rolle = wand.querySelector(".rolle");
  const toene = wand.querySelector(".toene");
  const name = wand.querySelector(".farbname");
  let aktiv = 0, lauf = 0, fertig = null;

  const setzeTon = ([, farbe, schrift]) => {
    wand.style.setProperty("--schrift", schrift);
    wand.style.setProperty("--gegen", schrift === HELL ? DUNKEL : "#ffffff");
    wand.querySelectorAll(".eimerfarbe").forEach((e) => { e.style.fill = farbe; });
  };

  function streichen(ton) {
    cancelAnimationFrame(lauf);
    if (fertig) fertig();
    const farbe = ton[1];
    const ende = () => {
      wand.style.setProperty("--farbe", farbe);
      bahnen.replaceChildren();
      rolle.style.opacity = 0;
      fertig = null;
    };
    if (ruhig.matches) { setzeTon(ton); ende(); return; }

    const n = innerWidth < 860 ? 4 : 7;
    const b = wand.clientWidth / n, h = wand.clientHeight;
    const mitte = b * 0.16, hoch = b * 1.5; /* Mitte der Walze und ganze Rolle, aus dem SVG 200 x 300 */
    const flor = rolle.querySelector("#flor");
    const streifen = Array.from({ length: n }, (_, i) => {
      const s = document.createElement("i");
      s.style.background = farbe;
      s.style.transformOrigin = i % 2 ? "bottom" : "top";
      return s;
    });
    bahnen.replaceChildren(...streifen);
    rolle.style.width = b + "px";
    rolle.style.height = hoch + "px";
    rolle.querySelector(".walze").style.fill = farbe;
    rolle.style.opacity = 1;
    fertig = ende;

    const dauer = 2100, quer = 0.14; /* quer: Anteil je Bahn fuer den Wechsel zur naechsten */
    let start = null, gewechselt = false;
    const bild = (t) => {
      start ??= t;
      const p = Math.min((t - start) / dauer, 1);
      const e = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
      const pos = e * n, i = Math.min(Math.floor(pos), n - 1), g = pos - i;
      const f = Math.min(g / (1 - quer), 1), w = Math.max(0, (g - 1 + quer) / quer);
      streifen.forEach((s, k) => { s.style.transform = `scaleY(${k < i ? 1 : k > i ? 0 : f})`; });
      const letzte = i === n - 1, hin = i % 2 ? -1 : 1;
      const y = (i % 2 ? 1 - f : f) * h - mitte + (letzte ? w * hin * hoch : 0);
      rolle.style.transform = `translate(${(i + (letzte ? 0 : w)) * b}px, ${y}px)`;
      flor.setAttribute("patternTransform", `translate(0 ${(-y * 0.6) % 20})`);
      if (!gewechselt && p > 0.18) { gewechselt = true; setzeTon(ton); }
      if (p < 1) lauf = requestAnimationFrame(bild); else ende();
    };
    lauf = requestAnimationFrame(bild);
  }

  function waehle(i, fokus) {
    aktiv = i;
    [...toene.children].forEach((k, j) => {
      k.setAttribute("aria-checked", j === i);
      k.tabIndex = j === i ? 0 : -1;
    });
    if (fokus) toene.children[i].focus();
    name.textContent = FARBEN[i][0];
    streichen(FARBEN[i]);
  }

  FARBEN.forEach(([titel, farbe], i) => {
    const k = document.createElement("button");
    k.type = "button";
    k.setAttribute("role", "radio");
    k.setAttribute("aria-label", titel);
    k.title = titel;
    k.style.setProperty("--c", farbe);
    k.addEventListener("click", () => { if (i !== aktiv) waehle(i); });
    toene.append(k);
  });
  toene.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    waehle((aktiv + d + FARBEN.length) % FARBEN.length, true);
  });
  if (!ruhig.matches) wand.style.setProperty("--farbe", "#EEF0E9");
  waehle(0);

  /* Leistungen: Farbstreifen */
  const artikel = [...document.querySelectorAll(".streifen article")];
  const oeffne = (a) => artikel.forEach((x) => {
    x.classList.toggle("offen", x === a);
    x.querySelector("button").setAttribute("aria-expanded", x === a);
  });
  const maus = matchMedia("(hover: hover) and (min-width: 861px)");
  artikel.forEach((a) => {
    a.querySelector("button").addEventListener("click", () => oeffne(a));
    let warte;
    a.addEventListener("pointerenter", () => { if (maus.matches) warte = setTimeout(() => oeffne(a), 120); });
    a.addEventListener("pointerleave", () => clearTimeout(warte));
  });

  /* Vorher / nachher */
  const v = document.querySelector(".vergleich");
  v.querySelector("input").addEventListener("input", (e) => v.style.setProperty("--x", e.target.value + "%"));
})();
