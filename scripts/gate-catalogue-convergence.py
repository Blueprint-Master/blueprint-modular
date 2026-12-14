#!/usr/bin/env python3
"""
gate-catalogue-convergence.py
Bloque toute divergence entre le catalogue MCP et sa source TS.

Invariant garanti (cf. audit + PR1) :
    set(catalogue)  ==  set(exports publics bpm.*)  −  set(internes connus)

- exports publics bpm.*  : extraits du barrel packages/core/src/bpm.tsx.
- internes connus        : sous-composants non exportés publiquement
                           (popovers, *Leaflet, variantes *Analytics/*Classic…).
- catalogue              : lib/generated/bpm-components.json (dérivé en PR1).

RÉUTILISATION (source unique) : le filtre internes ET l'extracteur du barrel
sont IMPORTÉS de scripts/generate-bpm-components-json.py (le générateur de PR1).
On ne redéfinit AUCUNE liste codée en dur ici — sinon elle pourrait diverger du
générateur, ce qui réintroduirait le bug que ce gate doit empêcher. La
comparaison est strictement TS ↔ catalogue ; le registre Python historique
(_doc_components.py) n'intervient JAMAIS comme source de vérité.

Échec (exit 1) si :
  - un composant public exporté sur bpm.* est absent du catalogue (TS \\ CAT) ;
  - une entrée du catalogue n'a pas de pendant exporté sur le barrel (CAT \\ TS).

Le registre doit documenter chaque entrée publique avec des props, un
exemple et une annotation. Seul un humain peut valider une proposition.
Les fiches de détail internes restent identifiées séparément dans llms.txt.

Run depuis la racine du repo :
  python scripts/gate-catalogue-convergence.py
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
GENERATOR = REPO_ROOT / "scripts" / "generate-bpm-components-json.py"
CATALOGUE = REPO_ROOT / "lib" / "generated" / "bpm-components.json"
MCP_REGISTRY = REPO_ROOT / "lib" / "generated" / "mcp-registry.json"

# La couverture doit suivre les futurs ajouts. Le plancher détecte aussi
# un retrait accidentel du barrel qui se propagerait à tous les fichiers.
ANNOTATED_BASELINE = 184


def load_generator():
    """Importe le générateur de PR1 (main() gardé par __main__ → sans effet de
    bord) pour réutiliser SON filtre internes et SON extracteur de barrel."""
    spec = importlib.util.spec_from_file_location("_bpm_gen", GENERATOR)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def main() -> int:
    print("── Catalogue convergence (catalogue ⊆ barrel TS) ───")

    gen = load_generator()
    extract_barrel_components = gen.load_barrel_extractor()

    # set_TS = exports publics bpm.* (barrel) − internes connus.
    # On réutilise les MÊMES objets que le générateur (aucune liste dupliquée).
    barrel = extract_barrel_components(gen.BPM_TSX)
    public = [n for n in barrel if n not in gen.INTERNAL_COMPONENTS]
    set_ts = {f"bpm.{n}" for n in public}

    # set_CAT = noms du catalogue dérivé.
    catalogue = json.loads(CATALOGUE.read_text(encoding="utf-8"))["components"]
    set_cat = {c["name"] for c in catalogue}

    missing_from_catalogue = sorted(set_ts - set_cat)  # exporté mais hors catalogue
    orphan_in_catalogue = sorted(set_cat - set_ts)      # catalogue sans source TS

    ok = True

    if missing_from_catalogue:
        ok = False
        print(
            f"  [FAIL] {len(missing_from_catalogue)} composant(s) exporté(s) sur bpm.* "
            f"ABSENT(S) du catalogue (TS \\ CAT) :"
        )
        for name in missing_from_catalogue:
            print(f"         - {name}")

    if orphan_in_catalogue:
        ok = False
        print(
            f"  [FAIL] {len(orphan_in_catalogue)} entrée(s) de catalogue SANS export "
            f"sur le barrel (CAT \\ TS) :"
        )
        for name in orphan_in_catalogue:
            print(f"         - {name}")

    if len(catalogue) != len(set_cat) or len({c["slug"] for c in catalogue}) != len(catalogue):
        ok = False
        print("  [FAIL] doublon de nom ou de slug dans le catalogue.")

    if ok:
        print(f"  [OK] catalogue ≡ barrel TS : {len(set_cat)} composants publics.")

    # Contrôler les noms, pas seulement les totaux. Une fiche interne ne doit
    # jamais compenser une fiche publique absente ou usurper son nom.
    try:
        sections = re.split(r"^## (bpm\.\w+)\s*$", gen.LLMS_TXT.read_text(encoding="utf-8"), flags=re.M)
        names = sections[1::2]
        internal = {name for name, body in zip(names, sections[2::2]) if re.search(r"^@internal ", body, re.M)}
        if (len(names) != len(set(names)) or set(names) - internal != set_cat
                or internal != {f"bpm.{key}" for key in gen.INTERNAL_COMPONENTS}):
            ok = False
            print("  [FAIL] fiches publiques ou internes de llms.txt désynchronisées.")
        else:
            print(f"  [OK] llms.txt : {len(set_cat)} fiches publiques et {len(internal)} fiches internes.")

        entries = json.loads(MCP_REGISTRY.read_text(encoding="utf-8"))["components"]
        expected = {(c["name"], c["slug"]) for c in catalogue}
        actual = {(c["name"], c["slug"]) for c in entries}
        if expected != actual or len(entries) != len(expected):
            ok = False
            print(f"  [FAIL] registre MCP différent du catalogue : {sorted(expected ^ actual)} (vérifier les doublons).")

        incomplete = [c["name"] for c in entries if not (
            c.get("semantics") and (c.get("props") or "").strip() and (c.get("example") or "").strip()
        )]
        if incomplete or len(entries) < ANNOTATED_BASELINE:
            ok = False
            print(f"  [FAIL] fiches incomplètes : {incomplete} (minimum {ANNOTATED_BASELINE} fiches complètes).")
        else:
            print(f"  [OK] registre MCP : {len(entries)} fiches avec annotation, props et exemple.")
    except (OSError, KeyError, ValueError, TypeError) as error:
        ok = False
        print(f"  [FAIL] document ou registre absent ou illisible : {error}")

    print("── Catalogue convergence : " + ("PASS" if ok else "FAIL") + " ──")
    if not ok:
        print("     Le catalogue est dérivé du barrel : régénérez puis committez —")
        print("     python scripts/generate-llms-txt.py")
        print("     python scripts/generate-bpm-components-json.py")
        print("     node scripts/generate-mcp-registry.mjs")
        print("     node scripts/generate-component-examples.mjs")

    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
