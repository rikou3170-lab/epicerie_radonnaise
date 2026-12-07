/* ═══════════════════════════════════════════════════════════════════════
 *  NUMÉRO DE VERSION — changé automatiquement par sources/publier.mjs.
 * ═══════════════════════════════════════════════════════════════════════ */

var VERSION = "3.2r13";

// v3.2 Rev 1 : affichage du numéro « 3.2r1 » en « 3.2 Rev 1 » (le numéro technique reste sans espace).
var nomVersion = (v) => String(v || "").replace(/^(\d+\.\d+)r(\d+)$/, "$1 Rev $2");
