/* ═══════════════════════════════════════════════════════════════════════
 *  ROUE DE NOËL SANS APPLI (v3.2) — pour les clients à la carte papier (souvent les plus âgés).
 *  Marion tape prénom + nom, la roue tourne en plein écran, le client dit « stop » et Marion clique :
 *  le tirage (une chance sur deux) se fait à ce moment-là. Un « Gagné » = 1 ticket pour le tirage au sort.
 *  Rangement : collection « tirages » (lecture et écriture réservées à l'épicerie, aucune règle à changer),
 *  documents { papier: true, prenom, nomFamille, nom, cle, tickets, periode, tours, cree, maj }.
 *  Les noms sont effacés automatiquement après le dernier tirage prévu.
 * ═══════════════════════════════════════════════════════════════════════ */

// Clé de comparaison d'un nom (sans accents, sans majuscules, espaces simples) : évite les doublons.
var clePapier = (prenom, nom) =>
    (String(prenom || "") + " " + String(nom || ""))
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim(),
  // Tickets valables pour le prochain tirage (ceux d'une période passée ne comptent plus).
  ticketsPapier = (p, roue) => (p && Number(p.periode) === $s(roue).periode && Number(p.tickets)) || 0,
  // Participants « sans appli » au tirage, au même format que ceux de l'appli.
  participantsPapier = (liste, roue) =>
    (liste || [])
      .map((p) => ({ id: p.id, prenom: p.prenom || "", nom: p.nom || "", tickets: ticketsPapier(p, roue), papier: !0 }))
      .filter((p) => p.tickets > 0);

// Liste des joueurs sans appli, lue en direct (réservée à l'épicerie).
function usePapier(actif) {
  let [l, setL] = (0, React.useState)([]);
  (0, React.useEffect)(() => {
    if (!actif) return;
    return onSnapshot(
      collection(db, "tirages"),
      (x) => setL(x.docs.map((y) => ({ ...y.data(), id: y.id })).filter((y) => y.papier === !0)),
      () => setL([]),
    );
  }, [actif]);
  return l;
}

// Guirlande lumineuse en haut de l'écran.
function GuirlandePapier({ vite }) {
  let coul = ["#FF4D5E", "#FFD86B", "#5FD068", "#7FC8FF", "#FFFFFF"],
    pts = [];
  for (let s = 0; s < 3; s++) for (let o of [0.15, 0.38, 0.62, 0.85]) pts.push([s * 100 + 100 * o, 6 + 80 * o * (1 - o)]);
  let fil = (y) =>
    "M-5 " +
    y +
    Array.from({ length: 3 }, (o, a) => " Q" + (a * 100 + 50) + " " + (y + 40) + " " + (a * 100 + 100 + (a === 2 ? 5 : 0)) + " " + y).join("");
  return React.default.createElement(
    "svg",
    { className: "guirl" + (vite ? " vite" : ""), viewBox: "0 0 300 66", preserveAspectRatio: "xMidYMin meet", "aria-hidden": "true" },
    React.default.createElement("path", { d: fil(6), fill: "none", stroke: "#174A22", strokeWidth: "11", strokeLinecap: "round" }),
    React.default.createElement("path", { d: fil(6), fill: "none", stroke: "#2E8B3A", strokeWidth: "13", strokeDasharray: "1.5 3.2", strokeLinecap: "round" }),
    React.default.createElement("path", { d: fil(9), fill: "none", stroke: "#E9B949", strokeWidth: "1.2", strokeDasharray: "5 3", opacity: ".8" }),
    pts.map(([x, y], a) =>
      React.default.createElement(
        "g",
        { key: a, transform: `translate(${x} ${y + 3}) rotate(${((a % 3) - 1) * 12})` },
        React.default.createElement("rect", { x: "-2.6", y: "0", width: "5.2", height: "4.5", rx: "1", fill: "#C9A13B" }),
        React.default.createElement("ellipse", {
          className: "amp-g c" + (a % 2),
          cx: "0",
          cy: "11",
          rx: "5",
          ry: "7.5",
          fill: coul[a % coul.length],
          style: { color: coul[a % coul.length], animationDelay: (a % 3) * 0.25 + "s" },
        }),
      ),
    ),
  );
}

// Étoiles scintillantes.
var EtoilesPapier = () =>
  React.default.createElement(
    "div",
    { className: "roue-etoiles", "aria-hidden": "true" },
    Array.from({ length: 18 }, (t, e) =>
      React.default.createElement("i", {
        key: e,
        style: { left: ((e * 53) % 97) + 1.5 + "%", top: 12 + ((e * 37) % 85) + "%", animationDelay: (e % 6) * 0.4 + "s" },
      }),
    ),
  );

// Dessin de la roue : 8 parts, « GAGNÉ » (vert, parts paires) et « PERDU » (rouge) en alternance.
var posPapier = (deg, r) => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)];
function RouePapierSvg({ angle = 0, taille = 300, tourne }) {
  let coul = ["#FF4D5E", "#FFD86B", "#5FD068", "#7FC8FF"];
  return React.default.createElement(
    "svg",
    {
      className: "roue-svg" + (tourne ? " vite" : ""),
      viewBox: "-118 -122 236 240",
      width: taille,
      height: (taille * 240) / 236,
      style: { display: "block", overflow: "visible" },
      "aria-hidden": "true",
    },
    React.default.createElement(
      "defs",
      null,
      React.default.createElement(
        "radialGradient",
        { id: "pv", cx: "0", cy: "0", r: "1", gradientUnits: "userSpaceOnUse", gradientTransform: "scale(100)" },
        React.default.createElement("stop", { offset: ".15", stopColor: "#FFF3C4" }),
        React.default.createElement("stop", { offset: ".55", stopColor: "#F2C14E" }),
        React.default.createElement("stop", { offset: "1", stopColor: "#B8860B" }),
      ),
      React.default.createElement(
        "radialGradient",
        { id: "pr", cx: "0", cy: "0", r: "1", gradientUnits: "userSpaceOnUse", gradientTransform: "scale(100)" },
        React.default.createElement("stop", { offset: ".25", stopColor: "#D8394A" }),
        React.default.createElement("stop", { offset: "1", stopColor: "#A61E2F" }),
      ),
      React.default.createElement(
        "linearGradient",
        { id: "por", x1: "0", y1: "-1", x2: "0", y2: "1" },
        React.default.createElement("stop", { offset: "0", stopColor: "#FFF3C4" }),
        React.default.createElement("stop", { offset: ".5", stopColor: "#E9B949" }),
        React.default.createElement("stop", { offset: "1", stopColor: "#B8860B" }),
      ),
    ),
    React.default.createElement("circle", { r: "114", fill: "url(#por)" }),
    React.default.createElement("circle", { r: "106", fill: "#5B1520" }),
    Array.from({ length: 16 }, (i, s) => {
      let [x, y] = posPapier(s * 22.5, 110),
        c = coul[s % 4];
      return React.default.createElement("circle", {
        key: "l" + s,
        className: "amp c" + (s % 2),
        cx: x,
        cy: y,
        r: "4.4",
        fill: c,
        style: { color: c, animationDelay: (s % 4) * 0.12 + "s" },
      });
    }),
    React.default.createElement(
      "g",
      { transform: `rotate(${angle})` },
      Array.from({ length: Ck }, (i, s) => {
        let a0 = s * vb - vb / 2,
          a1 = a0 + vb,
          [x0, y0] = posPapier(a0, 100),
          [x1, y1] = posPapier(a1, 100),
          gagne = s % 2 === 0;
        return React.default.createElement(
          "g",
          { key: s },
          React.default.createElement("path", {
            d: `M0 0 L${x0} ${y0} A100 100 0 0 1 ${x1} ${y1} Z`,
            fill: gagne ? "url(#pv)" : "url(#pr)",
            stroke: "#FFE9A8",
            strokeWidth: "1.6",
          }),
          React.default.createElement(
            "text",
            {
              transform: `rotate(${s * vb - 90}) translate(64 0)`,
              textAnchor: "middle",
              dominantBaseline: "central",
              style: { fontFamily: "'Nunito', system-ui, sans-serif", fontWeight: 900, fontSize: 15, letterSpacing: 1.5 },
              fill: gagne ? "#7A1020" : "#FFFFFF",
            },
            gagne ? "GAGNÉ" : "PERDU",
          ),
        );
      }),
    ),
    React.default.createElement("circle", { r: "22", fill: "url(#por)", stroke: "#FFF3C4", strokeWidth: "2" }),
    React.default.createElement("path", {
      d: "M0 -13 L3.8 -4.2 L13.2 -4 L5.9 1.9 L8.2 11.2 L0 6 L-8.2 11.2 L-5.9 1.9 L-13.2 -4 L-3.8 -4.2 Z",
      fill: "#7A1020",
    }),
    React.default.createElement("path", { d: "M0 -100 L-11 -124 L11 -124 Z", fill: "url(#por)", stroke: "#7A5A0B", strokeWidth: "1.5" }),
  );
}

// Sons (v3.2a) : musique dansante pendant que la roue tourne, puis fanfare (gagné) ou trombone (perdu).
// v3.2 Rev 4 : vrais instruments (fichiers sons/noel-*.mp3, Fluid R3 — Frank Wen, CC BY 3.0).
// Chargés à l'ouverture de la roue ; tant qu'ils ne sont pas prêts (ou hors connexion), la musique de synthèse prend le relais.
var SONS_ROUE = {},
  chargerSonsRoue = () => {
    if (SONS_ROUE.lance) return;
    SONS_ROUE.lance = !0;
    let O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!O) return;
    let dec = new O(2, 1, 44100);
    ["boucle", "gagne", "perdu"].forEach((n) =>
      fetch("sons/noel-" + n + ".mp3")
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
        .then((b) => new Promise((ok, ko) => dec.decodeAudioData(b, ok, ko)))
        .then((b) => (SONS_ROUE[n] = b))
        .catch(() => {}),
    );
  },
  jouerSonRoue = (e, n, boucle) => {
    let b = SONS_ROUE[n];
    if (!e || !b) return null;
    try {
      let s = e.createBufferSource(),
        g = e.createGain();
      (s.buffer = b), (s.loop = !!boucle), (g.gain.value = 0.9), s.connect(g).connect(e.destination), s.start(e.currentTime + 0.02);
      return () => {
        try {
          let t = e.currentTime;
          g.gain.setValueAtTime(g.gain.value, t), g.gain.linearRampToValueAtTime(1e-4, t + 0.4), s.stop(t + 0.45);
        } catch {}
      };
    } catch {
      return null;
    }
  };

// Instruments de synthèse (aucun fichier son à télécharger).
function instrumentsPapier(e, sortie) {
  let note = (f, t, d, type, vol, vib) => {
      let o = e.createOscillator(),
        g = e.createGain();
      (o.type = type), (o.frequency.value = f);
      if (vib) {
        let l = e.createOscillator(),
          lg = e.createGain();
        (l.frequency.value = 6), (lg.gain.value = vib), l.connect(lg).connect(o.frequency), l.start(t), l.stop(t + d + 0.05);
      }
      g.gain.setValueAtTime(1e-4, t), g.gain.exponentialRampToValueAtTime(vol, t + 0.012), g.gain.exponentialRampToValueAtTime(1e-4, t + d);
      o.connect(g).connect(sortie), o.start(t), o.stop(t + d + 0.05);
      return o;
    },
    kick = (t) => {
      let o = e.createOscillator(),
        g = e.createGain();
      o.frequency.setValueAtTime(150, t), o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      g.gain.setValueAtTime(0.9, t), g.gain.exponentialRampToValueAtTime(1e-4, t + 0.18);
      o.connect(g).connect(sortie), o.start(t), o.stop(t + 0.2);
    },
    charley = (t) => {
      let b = e.createBuffer(1, Math.floor(e.sampleRate * 0.05), e.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      let s = e.createBufferSource(),
        f = e.createBiquadFilter(),
        g = e.createGain();
      (s.buffer = b), (f.type = "highpass"), (f.frequency.value = 7000), g.gain.setValueAtTime(0.28, t);
      s.connect(f).connect(g).connect(sortie), s.start(t);
    };
  return { note, kick, charley };
}

// Musique de Noël en boucle pendant que la roue tourne ; renvoie la fonction qui l'arrête (fondu).
function musiqueSuspense() {
  let e = vi;
  if (!e) return () => {};
  let vrai = jouerSonRoue(e, "boucle", !0);
  if (vrai) return vrai;
  try {
    let sortie = e.createGain();
    (sortie.gain.value = 0.5), sortie.connect(e.destination);
    let { note, kick, charley } = instrumentsPapier(e, sortie),
      // « Jingle Bells » (J. Pierpont, 1857, domaine public) façon boîte à musique + grelots de traîneau
      croche = 60 / 150 / 2,
      C = 523, D = 587, E = 659, F = 698, G = 784,
      // [note, durée en croches] — 16 mesures de 8 croches
      air = [
        [E, 2], [E, 2], [E, 4], [E, 2], [E, 2], [E, 4], [E, 2], [G, 2], [C, 3], [D, 1], [E, 8],
        [F, 2], [F, 2], [F, 3], [F, 1], [F, 2], [E, 2], [E, 2], [E, 1], [E, 1], [E, 2], [D, 2], [D, 2], [E, 2], [D, 4], [G, 4],
        [E, 2], [E, 2], [E, 4], [E, 2], [E, 2], [E, 4], [E, 2], [G, 2], [C, 3], [D, 1], [E, 8],
        [F, 2], [F, 2], [F, 3], [F, 1], [F, 2], [E, 2], [E, 2], [E, 1], [E, 1], [G, 2], [G, 2], [F, 2], [D, 2], [C, 8],
      ],
      // basse par mesure (fondamentale / quinte sur les temps)
      accords = [[131, 196], [131, 196], [131, 196], [131, 196], [175, 262], [131, 196], [196, 294], [196, 294],
        [131, 196], [131, 196], [131, 196], [131, 196], [175, 262], [131, 196], [196, 294], [131, 196]],
      departs = air.reduce((a, [, d], i) => (a.push(i ? a[i - 1] + air[i - 1][1] : 0), a), []),
      total = 128,
      pas = 0,
      prochain = e.currentTime + 0.05,
      minuterie = setInterval(() => {
        // on prépare les notes 0,3 s à l'avance
        for (; prochain < e.currentTime + 0.3; ) {
          let p = pas % total,
            m = Math.floor(p / 8),
            b = p % 8,
            i = departs.indexOf(p);
          // grelots sur chaque croche, basse sur les temps
          charley(prochain);
          b % 2 === 0 && note(accords[m][(b / 2) % 2], prochain, croche * 1.6, "triangle", 0.22);
          // mélodie : clochette (son pur + octave) pour les notes qui commencent ici
          i >= 0 &&
            (note(air[i][0], prochain, croche * Math.max(1.2, air[i][1] * 0.9), "triangle", 0.16),
            note(air[i][0] * 2, prochain, croche * 1.1, "sine", 0.05));
          pas++, (prochain += croche);
        }
      }, 80);
    return () => {
      clearInterval(minuterie);
      try {
        let n = e.currentTime;
        sortie.gain.setValueAtTime(sortie.gain.value, n), sortie.gain.linearRampToValueAtTime(1e-4, n + 0.25);
        setTimeout(() => sortie.disconnect(), 800);
      } catch {}
    };
  } catch {
    return () => {};
  }
}

// Petite fanfare « gagné » ou air triste « perdu » (trombone qui descend).
function jinglePapier(g) {
  let e = vi;
  if (!e) return;
  if (jouerSonRoue(e, g ? "gagne" : "perdu")) return;
  try {
    let sortie = e.createGain();
    (sortie.gain.value = 0.6), sortie.connect(e.destination);
    let { note, kick } = instrumentsPapier(e, sortie),
      t = e.currentTime + 0.05;
    if (g) {
      [523, 659, 784].forEach((f, i) => note(f, t + i * 0.12, 0.14, "square", 0.12)),
        note(1047, t + 0.36, 0.22, "square", 0.13),
        note(784, t + 0.6, 0.12, "square", 0.11),
        [523, 659, 784, 1047].forEach((f) => note(f, t + 0.74, 1.1, "sawtooth", 0.06)),
        note(1047, t + 0.74, 1.1, "square", 0.1, 8),
        note(131, t + 0.74, 1, "triangle", 0.3),
        kick(t + 0.74),
        kick(t + 0.36);
    } else
      [392, 370, 349].forEach((f, i) => note(f, t + i * 0.42, 0.38, "sawtooth", 0.12)),
        note(330, t + 1.26, 1.1, "sawtooth", 0.12, 7);
  } catch {}
}

// Décor de Noël de la roue sans appli (v3.2a) : velours rouge, or, ticket d'or.
var CSS_PAPIER = `
.pap-fond{background:radial-gradient(circle at 50% 32%,#9B1B30 0%,#5E0E1C 50%,#24060C 100%)!important}
.pap-fond .roue-in h2{font-size:58px}
.pap-nom{font-size:24px;font-weight:800;color:#FFE9A8;letter-spacing:.5px;text-shadow:0 2px 6px rgba(0,0,0,.4)}
.ticket-or{position:relative;width:min(580px,88vw);padding:26px 46px;border-radius:14px;color:#4A2511;text-align:center;
 background:linear-gradient(115deg,#B8860B 0%,#F6D47A 22%,#FFF6CF 38%,#E9B949 55%,#C9971C 72%,#FFE9A0 88%,#B8860B 100%);
 box-shadow:inset 0 0 0 3px rgba(255,255,255,.35);
 -webkit-mask:radial-gradient(circle at 0 50%,transparent 22px,#000 23px) left/51% 100% no-repeat,radial-gradient(circle at 100% 50%,transparent 22px,#000 23px) right/51% 100% no-repeat;
 mask:radial-gradient(circle at 0 50%,transparent 22px,#000 23px) left/51% 100% no-repeat,radial-gradient(circle at 100% 50%,transparent 22px,#000 23px) right/51% 100% no-repeat;
 overflow:hidden}
.ticket-ombre{filter:drop-shadow(0 18px 28px rgba(0,0,0,.55));animation:ticketArrive .9s cubic-bezier(.2,1.4,.4,1) both}
.ticket-or:before{content:"";position:absolute;inset:10px 34px;border:2px dashed rgba(74,37,17,.45);border-radius:8px;pointer-events:none}
.ticket-or:after{content:"";position:absolute;top:-20%;bottom:-20%;width:38%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.75),transparent);transform:skewX(-18deg);animation:ticketBrille 2.6s ease-in-out .9s infinite}
@keyframes ticketArrive{0%{opacity:0;transform:scale(.3) rotate(-25deg)}100%{opacity:1;transform:scale(1) rotate(-3deg)}}
@keyframes ticketBrille{0%{left:-60%}55%,100%{left:130%}}
.ticket-or .t-haut{font-size:15px;font-weight:900;letter-spacing:6px;text-transform:uppercase}
.ticket-or .t-titre{font-family:'Sacramento',cursive;font-size:68px;line-height:1.1;margin:10px 0 4px;color:#7A1020}
.ticket-or .t-bas{font-size:15px;font-weight:700;opacity:.85}
.ticket-or .t-etoiles{font-size:18px;letter-spacing:10px;color:#7A1020}
.pap-entete{width:100%;border-radius:22px;padding:58px 20px 22px;margin-bottom:16px;position:relative;overflow:hidden;text-align:center;color:#FFE9A8;
 background:radial-gradient(circle at 50% 20%,#9B1B30 0%,#5E0E1C 60%,#3A0912 100%);box-shadow:0 10px 30px rgba(94,14,28,.35)}
.pap-entete .guirl{position:absolute;max-height:60px}
.pap-entete h1{font-family:'Sacramento',cursive;font-weight:400;font-size:56px;line-height:1.05;margin:0;
 background:linear-gradient(100deg,#B8860B,#FFF3C4 40%,#E9B949 60%,#B8860B);-webkit-background-clip:text;background-clip:text;color:transparent}
.pap-entete p{margin:8px 0 0;font-size:15px;color:#FFE9C8}
.pap-carte{width:100%;background:#fff;border:2px solid #E9B949;border-radius:20px;padding:16px 18px 20px;box-shadow:0 6px 20px rgba(0,0,0,.08);display:flex;flex-direction:column;align-items:center}
.pap-carte .btn.terra{background:linear-gradient(100deg,#9B1B30,#C8283F);border-color:#7A1020;color:#fff}
.pap-fond .roue-res.g{color:#FFE08A}
@media (max-width:560px){.ticket-or{padding:20px 30px}.ticket-or .t-titre{font-size:46px}.ticket-or .t-haut{font-size:12px;letter-spacing:4px}}
`;

// Le ticket d'or du gagnant.
var TicketOr = ({ nom, tickets }) =>
  React.default.createElement(
    "div",
    { className: "ticket-ombre" },
    React.default.createElement(
      "div",
      { className: "ticket-or" },
      React.default.createElement("div", { className: "t-haut" }, "★ Ticket gagnant ★"),
      React.default.createElement("div", { className: "t-titre" }, nom),
      React.default.createElement("div", { className: "t-etoiles" }, "✦ ✦ ✦"),
      React.default.createElement(
        "div",
        { className: "t-bas" },
        "Valable pour le tirage au sort de Noël · Épicerie Raddonnaise",
        tickets > 1 ? " · " + tickets + " tickets d'or" : "",
      ),
    ),
  );

// Écran « Roue sans appli » : saisie du nom, roue plein écran (stop au clic), résultat, liste des joueurs.
function RoueSansAppli({ roue, papier, onClose }) {
  let i = $s(roue),
    ouvert = tv(roue),
    [prenom, setPrenom] = (0, React.useState)(""),
    [nom, setNom] = (0, React.useState)(""),
    [etape, setEtape] = (0, React.useState)("nom"),
    [angle, setAngle] = (0, React.useState)(0),
    [gagne, setGagne] = (0, React.useState)(null),
    [joueur, setJoueur] = (0, React.useState)(null),
    [err, setErr] = (0, React.useState)(""),
    ang = (0, React.useRef)(0),
    anim = (0, React.useRef)(0),
    arrete = (0, React.useRef)(!1),
    finMusique = (0, React.useRef)(null),
    cle = clePapier(prenom, nom),
    existant = cle ? papier.find((p) => p.cle === cle) : null,
    propositions =
      cle.length >= 2 && !existant
        ? papier.filter((p) => (p.cle || "").includes(cle) || cle.split(" ").every((m) => (p.cle || "").includes(m))).slice(0, 5)
        : [],
    liste = [...papier].sort((a, b) => ticketsPapier(b, roue) - ticketsPapier(a, roue) || (a.nom || "").localeCompare(b.nom || "", "fr")),
    pret = prenom.trim().length >= 1 && nom.trim().length >= 1 && ouvert;
  (0, React.useEffect)(
    () => (
      chargerSonsRoue(),
      () => {
        cancelAnimationFrame(anim.current), finMusique.current?.();
      }
    ),
    [],
  );

  // Enregistre un tour joué (et le ticket si gagné). Rien n'est écrit si la roue est fermée.
  let enregistrer = async (g) => {
      let p = existant,
        id = p
          ? p.id
          : "papier-" +
            [...crypto.getRandomValues(new Uint32Array(16))]
              .map((w) => "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"[w % 56])
              .join(""),
        t = ticketsPapier(p, roue) + (g ? 1 : 0),
        maj1 = (x) => x.trim().replace(/\s+/g, " ").toLowerCase().replace(/(^|[\s-])(\S)/g, (m, a, c) => a + c.toUpperCase()),
        pr = maj1(prenom),
        nf = maj1(nom),
        b = writeBatch(db);
      b.set(
        doc2(db, "tirages", id),
        {
          papier: !0,
          prenom: pr,
          nomFamille: nf,
          nom: pr + " " + nf,
          cle,
          tickets: t,
          periode: i.periode,
          tours: (Number(p?.tours) || 0) + 1,
          maj: Date.now(),
          ...(p ? {} : { cree: Date.now() }),
        },
        { merge: !0 },
      );
      setJoueur({ nom: pr + " " + nf, tickets: t });
      try {
        await b.commit();
      } catch {
        setErr(
          g
            ? "⚠️ Ticket NON enregistré (connexion ?). Notez le nom et refaites un tour plus tard en ajoutant le ticket."
            : "⚠️ Tour non enregistré (connexion ?).",
        );
      }
    },
    // La roue tourne à vitesse constante jusqu'au « stop ».
    lancer = () => {
      if (!pret) return;
      Ek(), setErr(""), setGagne(null), (arrete.current = !1), setEtape("tourne"), finMusique.current?.(), (finMusique.current = musiqueSuspense());
      let v = 0.72,
        t0 = performance.now(),
        a0 = ang.current,
        boucle = (now) => {
          if (arrete.current) return;
          let a = a0 + (now - t0) * v;
          (ang.current = a), setAngle(a), (anim.current = requestAnimationFrame(boucle));
        };
      anim.current = requestAnimationFrame(boucle);
    },
    // « Stop » : le hasard décide maintenant (une chance sur deux), puis la roue ralentit jusqu'à la bonne part.
    stop = () => {
      if (etape !== "tourne" || arrete.current) return;
      (arrete.current = !0), cancelAnimationFrame(anim.current);
      let g = nv(),
        part = [0, 2, 4, 6].map((x) => (g ? x : x + 1))[Math.floor(bE() * 4)],
        decal = (bE() - 0.5) * (vb * 0.7),
        cible = (((360 - (part * vb + decal)) % 360) + 360) % 360,
        p = ang.current,
        m = ((p % 360) + 360) % 360,
        w = p + 360 * 7 + ((cible - m + 360) % 360),
        duree = 12e3,
        t0 = performance.now();
      setGagne(g), setEtape("ralentit"), enregistrer(g);
      let boucle = (now) => {
        let t = Math.min(1, (now - t0) / duree),
          e = 1 - Math.pow(1 - t, 3),
          a = p + (w - p) * e;
        (ang.current = a),
          setAngle(a),
          t < 1 ? (anim.current = requestAnimationFrame(boucle)) : (finMusique.current?.(), (finMusique.current = null), jinglePapier(g), setEtape("res"));
      };
      anim.current = requestAnimationFrame(boucle);
    },
    suivant = () => {
      setPrenom(""), setNom(""), setErr(""), setGagne(null), setJoueur(null), setEtape("nom");
    },
    retirer = async (p) => {
      let t = ticketsPapier(p, roue);
      if (!t) return;
      if (!(await CC("Retirer 1 ticket à " + (p.nom || "ce joueur") + " ? (en cas d'erreur seulement)", { ok: "Retirer" }))) return;
      try {
        let b = writeBatch(db);
        b.set(doc2(db, "tirages", p.id), { tickets: t - 1, periode: i.periode, maj: Date.now() }, { merge: !0 }), await b.commit();
      } catch {
        setErr("Ticket non retiré : vérifiez la connexion.");
      }
    };

  // Barre espace ou Entrée = stop (souris ou doigt : clic n'importe où sur la roue).
  (0, React.useEffect)(() => {
    if (etape !== "tourne") return;
    let k = (e) => {
      (e.key === " " || e.key === "Enter") && (e.preventDefault(), stop());
    };
    return window.addEventListener("keydown", k), () => window.removeEventListener("keydown", k);
  }, [etape]);

  // Roue la plus grande possible ; un peu plus petite au résultat pour que tout tienne à l'écran.
  let taille = Math.max(220, Math.min(560, window.innerWidth - 40, window.innerHeight - (etape === "res" ? 430 : 340)));
  if (etape !== "nom")
    return React.default.createElement(
      "div",
      {
        className: "roue-fond pap-fond",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": "Roue de Noël",
        onClick: etape === "tourne" ? stop : void 0,
        style: { cursor: etape === "tourne" ? "pointer" : "default" },
      },
      React.default.createElement("style", null, iv + CSS_PAPIER),
      React.default.createElement(GuirlandePapier, { vite: etape === "tourne" || etape === "ralentit" }),
      React.default.createElement(EtoilesPapier, null),
      etape === "res" && gagne && React.default.createElement(vk, null),
      React.default.createElement(
        "div",
        { className: "roue-in", style: { maxWidth: 640 } },
        etape !== "res" && React.default.createElement("h2", null, "La roue de Noël"),
        !(etape === "res" && gagne) && React.default.createElement("div", { className: "pap-nom" }, joueur?.nom || prenom + " " + nom),
        etape === "res" && gagne
          ? React.default.createElement(
              "div",
              { style: { margin: "26px 0 18px" } },
              React.default.createElement(TicketOr, { nom: joueur?.nom || prenom + " " + nom, tickets: joueur?.tickets || 1 }),
            )
          : React.default.createElement(RouePapierSvg, { angle, taille, tourne: etape === "tourne" || etape === "ralentit" }),
        etape === "tourne" &&
          React.default.createElement(
            "button",
            { className: "roue-b", style: { fontSize: 26, padding: "18px 24px" }, onClick: (e) => (e.stopPropagation(), stop()) },
            "✋ STOP !",
          ),
        etape === "tourne" &&
          React.default.createElement(
            "div",
            { className: "roue-cpt", style: { fontSize: 20, color: "#FFF3C4" } },
            "👉 Appuyez sur STOP pour arrêter la roue !",
          ),
        etape === "ralentit" && React.default.createElement("div", { className: "roue-cpt", style: { fontSize: 20 } }, "La roue ralentit…"),
        etape === "res" &&
          React.default.createElement(
            React.default.Fragment,
            null,
            React.default.createElement(
              "div",
              { className: "roue-res " + (gagne ? "g" : "p"), style: { fontSize: 38 } },
              gagne ? "Gagné !" : "Perdu… pas cette fois",
            ),
            React.default.createElement(
              "p",
              { style: { fontSize: 18 } },
              gagne ? "Vous avez gagné un ticket d'or ! Plus vous venez, plus vous avez de chances de gagner au tirage du 24 décembre." : "Revenez vite : chaque passage avec tampon offre un nouveau tour.",
            ),
            joueur &&
              React.default.createElement(
                "div",
                { className: "roue-cpt", style: { fontSize: 18 } },
                "Vous avez maintenant ",
                React.default.createElement("b", null, joueur.tickets),
                joueur.tickets > 1 ? " tickets d'or." : " ticket d'or.",
              ),
            err && React.default.createElement("div", { className: "err" }, err),
            React.default.createElement(
              "button",
              { className: "roue-b", onClick: suivant },
              "Terminer",
            ),
          ),
      ),
    );

  return React.default.createElement(
    "div",
    { className: "cs-main" },
    React.default.createElement("style", null, iv + CSS_PAPIER),
    React.default.createElement(
      "div",
      { className: "pap-entete" },
      React.default.createElement(GuirlandePapier, null),
      React.default.createElement("h1", null, "La roue de Noël"),
      React.default.createElement("p", null, "Pour les clients à la carte papier : un tour par passage en caisse avec au moins un tampon."),
    ),
    React.default.createElement(
      "div",
      { className: "pap-carte" },
    !ouvert &&
      React.default.createElement(
        "div",
        { className: "err", style: { background: "#FFF4D6", color: "#8A5A0B", borderColor: "#E9B949" } },
        "🔒 La roue n'est pas ouverte en ce moment (dates fixées dans l'admin).",
      ),
    React.default.createElement("label", { className: "lab" }, "Prénom"),
    React.default.createElement("input", {
      className: "inp",
      value: prenom,
      autoComplete: "off",
      autoCapitalize: "words",
      onChange: (e) => setPrenom(e.target.value.slice(0, 40)),
    }),
    React.default.createElement("label", { className: "lab", style: { marginTop: 10 } }, "Nom"),
    React.default.createElement("input", {
      className: "inp",
      value: nom,
      autoComplete: "off",
      autoCapitalize: "words",
      onChange: (e) => setNom(e.target.value.slice(0, 40)),
    }),
    existant &&
      React.default.createElement(
        "div",
        { className: "roue-l g", style: { marginTop: 8 } },
        "✓ Déjà inscrit(e) : ",
        ticketsPapier(existant, roue),
        " ticket",
        ticketsPapier(existant, roue) > 1 ? "s" : "",
        " pour le prochain tirage.",
      ),
    propositions.length > 0 &&
      React.default.createElement(
        "div",
        { className: "tir-liste", style: { marginTop: 8 } },
        propositions.map((p) =>
          React.default.createElement(
            "div",
            {
              key: p.id,
              style: { cursor: "pointer" },
              onClick: () => {
                setPrenom(p.prenom || ""), setNom(p.nomFamille || "");
              },
            },
            React.default.createElement("span", null, "C'est ", p.nom, " ?"),
            React.default.createElement("b", null, ticketsPapier(p, roue), " ticket", ticketsPapier(p, roue) > 1 ? "s" : ""),
          ),
        ),
      ),
    err && React.default.createElement("div", { className: "err" }, err),
    React.default.createElement(
      "div",
      { className: "actions", style: { marginTop: 16 } },
      React.default.createElement("button", { className: "btn gh", onClick: onClose }, "Retour"),
      React.default.createElement("button", { className: "btn terra", disabled: !pret, onClick: lancer }, "🎡 Faire tourner la roue"),
    ),
    ),
    liste.length > 0 &&
      React.default.createElement(
        React.default.Fragment,
        null,
        React.default.createElement("div", { className: "sous", style: { marginTop: 22 } }, "Joueurs sans appli (", liste.length, ")"),
        React.default.createElement(
          "div",
          { className: "tir-liste" },
          liste.map((p) => {
            let t = ticketsPapier(p, roue);
            return React.default.createElement(
              "div",
              { key: p.id },
              React.default.createElement("span", null, p.nom || "?"),
              React.default.createElement(
                "span",
                null,
                React.default.createElement("b", null, t, " ticket", t > 1 ? "s" : ""),
                t > 0 &&
                  React.default.createElement(
                    "button",
                    { className: "btn gh", style: { width: "auto", marginLeft: 10, padding: "4px 12px", minHeight: 0 }, onClick: () => retirer(p) },
                    "−1",
                  ),
              ),
            );
          }),
        ),
      ),
    React.default.createElement(
      "div",
      { className: "regle" },
      "Ces joueurs participent au tirage au sort avec les clients de l'appli (chaque ticket = une chance). Prénom et nom ne sont visibles que par l'épicerie et sont effacés automatiquement après le dernier tirage.",
    ),
  );
}
