/* ═══════════════════════════════════════════════════════════════════════
 *  ROUE DE NOËL — habillage commun (v3.2a) : velours rouge et or, parts « gagné » dorées,
 *  musique pendant que la roue tourne, fanfare / trombone au résultat, ticket d'or du gagnant.
 *  (Même code que sur la caisse, sources/caisse/28a-roue-sans-appli.js.)
 * ═══════════════════════════════════════════════════════════════════════ */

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
  let e = $i;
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
  let e = $i;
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
  W.default.createElement(
    "div",
    { className: "ticket-ombre" },
    W.default.createElement(
      "div",
      { className: "ticket-or" },
      W.default.createElement("div", { className: "t-haut" }, "★ Ticket gagnant ★"),
      W.default.createElement("div", { className: "t-titre" }, nom),
      W.default.createElement("div", { className: "t-etoiles" }, "✦ ✦ ✦"),
      W.default.createElement(
        "div",
        { className: "t-bas" },
        "Valable pour le tirage au sort de Noël · Épicerie Raddonnaise",
        tickets > 1 ? " · " + tickets + " tickets d'or" : "",
      ),
    ),
  );

