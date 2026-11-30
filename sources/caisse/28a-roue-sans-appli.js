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
        React.default.createElement("stop", { offset: ".25", stopColor: "#3E8E3A" }),
        React.default.createElement("stop", { offset: "1", stopColor: "#1F6B2B" }),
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
              fill: "#FFFFFF",
            },
            gagne ? "GAGNÉ" : "PERDU",
          ),
        );
      }),
    ),
    React.default.createElement("circle", { r: "22", fill: "url(#por)", stroke: "#FFF3C4", strokeWidth: "2" }),
    React.default.createElement("text", { textAnchor: "middle", dominantBaseline: "central", fontSize: "24" }, "❄️"),
    React.default.createElement("path", { d: "M0 -100 L-11 -124 L11 -124 Z", fill: "url(#por)", stroke: "#7A5A0B", strokeWidth: "1.5" }),
  );
}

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
    cle = clePapier(prenom, nom),
    existant = cle ? papier.find((p) => p.cle === cle) : null,
    propositions =
      cle.length >= 2 && !existant
        ? papier.filter((p) => (p.cle || "").includes(cle) || cle.split(" ").every((m) => (p.cle || "").includes(m))).slice(0, 5)
        : [],
    liste = [...papier].sort((a, b) => ticketsPapier(b, roue) - ticketsPapier(a, roue) || (a.nom || "").localeCompare(b.nom || "", "fr")),
    pret = prenom.trim().length >= 1 && nom.trim().length >= 1 && ouvert;
  (0, React.useEffect)(() => () => cancelAnimationFrame(anim.current), []);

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
      Ek(), setErr(""), setGagne(null), (arrete.current = !1), setEtape("tourne");
      let v = 0.72,
        t0 = performance.now(),
        a0 = ang.current,
        dernier = Math.floor((a0 + vb / 2) / vb),
        boucle = (now) => {
          if (arrete.current) return;
          let a = a0 + (now - t0) * v,
            s = Math.floor((a + vb / 2) / vb);
          s !== dernier && ((dernier = s), gk(0.5)), (ang.current = a), setAngle(a), (anim.current = requestAnimationFrame(boucle));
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
        w = p + 360 * 2 + ((cible - m + 360) % 360),
        duree = (3 * (w - p)) / 0.72,
        t0 = performance.now(),
        dernier = Math.floor((p + vb / 2) / vb);
      setGagne(g), setEtape("ralentit"), enregistrer(g);
      let boucle = (now) => {
        let t = Math.min(1, (now - t0) / duree),
          e = 1 - Math.pow(1 - t, 3),
          a = p + (w - p) * e,
          s = Math.floor((a + vb / 2) / vb);
        s !== dernier && ((dernier = s), gk(0.6 + 0.4 * (1 - t))),
          (ang.current = a),
          setAngle(a),
          t < 1 ? (anim.current = requestAnimationFrame(boucle)) : (Ak(g), setEtape("res"));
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
  let taille = Math.max(220, Math.min(560, window.innerWidth - 40, window.innerHeight - (etape === "res" ? 430 : 300)));
  if (etape !== "nom")
    return React.default.createElement(
      "div",
      {
        className: "roue-fond",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": "Roue de Noël",
        onClick: etape === "tourne" ? stop : void 0,
        style: { cursor: etape === "tourne" ? "pointer" : "default" },
      },
      React.default.createElement("style", null, iv),
      React.default.createElement(GuirlandePapier, { vite: etape === "tourne" || etape === "ralentit" }),
      React.default.createElement(EtoilesPapier, null),
      etape === "res" && gagne && React.default.createElement(vk, null),
      React.default.createElement(
        "div",
        { className: "roue-in", style: { maxWidth: 640 } },
        etape !== "res" && React.default.createElement("h2", null, "La roue de Noël"),
        React.default.createElement("p", { style: { fontSize: 22, margin: 0 } }, joueur?.nom || prenom + " " + nom),
        React.default.createElement(RouePapierSvg, { angle, taille, tourne: etape === "tourne" || etape === "ralentit" }),
        etape === "tourne" &&
          React.default.createElement(
            "button",
            { className: "roue-b", style: { fontSize: 26, padding: "18px 24px" }, onClick: (e) => (e.stopPropagation(), stop()) },
            "✋ STOP !",
          ),
        etape === "tourne" &&
          React.default.createElement("div", { className: "roue-cpt" }, "Dites « stop » : Marion clique (ou touche espace)."),
        etape === "ralentit" && React.default.createElement("div", { className: "roue-cpt", style: { fontSize: 20 } }, "La roue ralentit…"),
        etape === "res" &&
          React.default.createElement(
            React.default.Fragment,
            null,
            React.default.createElement(
              "div",
              { className: "roue-res " + (gagne ? "g" : "p"), style: { fontSize: 38 } },
              gagne ? "🎉 Gagné !" : "Perdu… pas cette fois",
            ),
            React.default.createElement(
              "p",
              { style: { fontSize: 18 } },
              gagne ? "Un ticket pour le tirage au sort de Noël !" : "Revenez vite : chaque passage avec tampon offre un nouveau tour.",
            ),
            joueur &&
              React.default.createElement(
                "div",
                { className: "roue-cpt", style: { fontSize: 18 } },
                "Tickets pour le prochain tirage : ",
                React.default.createElement("b", null, joueur.tickets),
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
    React.default.createElement("div", { className: "titre" }, "🎄 Roue de Noël sans appli"),
    React.default.createElement(
      "div",
      { className: "sous" },
      "Pour les clients à la carte papier : un tour par passage en caisse avec au moins un tampon.",
    ),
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
