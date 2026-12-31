#!/usr/bin/env python3
"""
generate-llms-txt.py
Génère public/llms.txt et public/llms-core.txt depuis les sources TypeScript.

Source principale  : packages/core/src/bpm.tsx  (interfaces + JSDoc)
Sources composants : components/bpm/*.tsx        (interfaces Props + JSDoc)

Run depuis la racine du repo :
  python scripts/generate-llms-txt.py

Options :
  --dry-run   Affiche le résultat sans écrire les fichiers
  --verbose   Affiche les composants parsés
"""

import json
import os
import re
import sys
import argparse
from pathlib import Path
from datetime import date

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

REPO_ROOT = Path(__file__).parent.parent
BPM_TSX   = REPO_ROOT / "packages" / "core" / "src" / "bpm.tsx"
COMP_DIR  = REPO_ROOT / "components" / "bpm"
OUT_FULL  = REPO_ROOT / "public" / "llms.txt"
OUT_CORE  = REPO_ROOT / "public" / "llms-core.txt"
SEMANTICS_JSON = REPO_ROOT / "lib" / "semantics" / "bpm-semantics.json"

# Couche sémantique curée (slug minuscule → entrée). Voir lib/semantics/types.ts.
try:
    SEMANTICS: dict = json.loads(SEMANTICS_JSON.read_text(encoding="utf-8"))["components"]
except Exception:
    SEMANTICS = {}

VERSION_RE    = re.compile(r'"version"\s*:\s*"([^"]+)"')
CORE_PKG_JSON = REPO_ROOT / "packages" / "core" / "package.json"
PYPROJECT     = REPO_ROOT / "pyproject.toml"

# Composants prioritaires pour llms-core.txt (tier local Qwen)
CORE_COMPONENTS = {
    "metric", "metricRow", "table", "plotlyChart", "modal",
    "button", "input", "selectbox", "numberInput", "badge",
    "tabs", "spinner", "pageHeader", "container", "card",
}

# Plus d'exclusion globale : le barrel est la source de vérité.
# Tous les composants exportés dans bpm.tsx sont inclus dans llms.txt.
EXCLUDE = set()

# Composants présents dans components/bpm/ mais non exportés dans le barrel.
# Documentés quand même dans llms.txt (référence machine complète).
# Mapping : bpm_name (camelCase) → fichier source (PascalCase, sans extension).
EXTRA_COMPONENTS: dict[str, str] = {
    "assistantPanel":         "AssistantPanel",
    "dataExplorerAnalytics":  "DataExplorerAnalytics",
    "dataExplorerClassic":    "DataExplorerClassic",
    "datePickerPopover":      "DatePickerPopover",
    "gpsMap":                 "GpsMap",
    "mapViewLeaflet":         "MapViewLeaflet",
    "offlineIndicator":       "OfflineIndicator",
    "timePickerPopover":      "TimePickerPopover",
    "toggle":                 "Toggle",
    "transition":             "Transition",
}

# ---------------------------------------------------------------------------
# Parser
# ---------------------------------------------------------------------------

def get_core_version() -> str:
    """Version npm publiée du paquet @blueprint-modular/core (surface React)."""
    try:
        txt = CORE_PKG_JSON.read_text(encoding="utf-8")
        m = VERSION_RE.search(txt)
        return m.group(1) if m else "unknown"
    except Exception:
        return "unknown"


def get_python_version() -> str:
    """Version PyPI publiée du paquet blueprint-modular (surface Python)."""
    try:
        txt = PYPROJECT.read_text(encoding="utf-8")
        m = re.search(r'^version\s*=\s*"([^"]+)"', txt, re.MULTILINE)
        return m.group(1) if m else "unknown"
    except Exception:
        return "unknown"


def parse_jsdoc(block: str) -> str:
    """Extrait le texte d'un bloc JSDoc /** ... */"""
    lines = []
    for line in block.strip().splitlines():
        line = re.sub(r"^\s*/?\*+/?\s*", "", line).strip()
        # Une ligne // aplatie avec le code commenterait l’exemple entier.
        if line.startswith("//"):
            continue
        if line:
            lines.append(line)
    return " ".join(lines)


def parse_interface_non_export(source: str, interface_name: str) -> list[dict]:
    """Interface sans mot-clé export (ex. ChatProps dans bpm.tsx)."""
    pattern = re.compile(
        r"interface\s+" + re.escape(interface_name) + r"\s*\{",
        re.DOTALL,
    )
    m = pattern.search(source)
    if not m:
        return []
    start = m.end()
    depth = 1
    i = start
    while i < len(source) and depth > 0:
        if source[i] == "{":
            depth += 1
        elif source[i] == "}":
            depth -= 1
        i += 1
    body = source[start : i - 1]
    props = []
    pending_doc = ""
    for line in body.splitlines():
        jsdoc_m = re.match(r"\s*/\*\*(.+?)\*/", line)
        if jsdoc_m:
            pending_doc = jsdoc_m.group(1).strip().strip("*").strip()
            continue
        prop_m = re.match(r"\s*(\w+)(\??):\s*(.+?)\s*;?\s*(?://.*)?$", line)
        if prop_m:
            name = prop_m.group(1)
            optional = prop_m.group(2) == "?"
            typ = prop_m.group(3).strip().rstrip(";").strip()
            typ = re.sub(r"\s+", " ", typ)
            props.append({
                "name": name,
                "type": typ,
                "required": not optional,
                "doc": pending_doc,
            })
            pending_doc = ""
        else:
            pending_doc = ""
    return props


def parse_props_interface(source: str, interface_name: str) -> list[dict]:
    """
    Extrait les props d'une interface TypeScript.
    Retourne une liste de {name, type, required, doc}
    """
    # Trouver le bloc de l'interface ou du type alias
    # [^{]* skip generic params and '=' to reach the opening brace
    pattern = re.compile(
        r"export\s+(?:interface|type)\s+" + re.escape(interface_name) + r"[^{]*\{",
        re.DOTALL
    )
    m = pattern.search(source)
    if not m:
        return []

    # Parser qui compte les accolades pour gérer les JSDoc avec {} imbriqués
    start = m.end()
    depth = 1
    i = start
    while i < len(source) and depth > 0:
        if source[i] == "{":
            depth += 1
        elif source[i] == "}":
            depth -= 1
        i += 1
    body = source[start:i-1]
    props = []
    # Parser ligne par ligne avec JSDoc précédent
    lines = body.splitlines()
    pending_doc = ""
    for line in lines:
        # JSDoc inline /** ... */
        jsdoc_m = re.match(r"\s*/\*\*(.+?)\*/", line)
        if jsdoc_m:
            pending_doc = jsdoc_m.group(1).strip().strip("*").strip()
            continue
        # Prop : name?: type ou name: type
        prop_m = re.match(r"\s*(\w+)(\??):\s*(.+?)\s*;?\s*(?://.*)?$", line)
        if prop_m:
            name     = prop_m.group(1)
            optional = prop_m.group(2) == "?"
            typ      = prop_m.group(3).strip().rstrip(";").strip()
            # Nettoyer les types complexes
            typ = re.sub(r"\s+", " ", typ)
            props.append({
                "name":     name,
                "type":     typ,
                "required": not optional,
                "doc":      pending_doc,
            })
            pending_doc = ""
        else:
            pending_doc = ""
    return props


def format_prop(p: dict) -> str:
    marker = "*" if p["required"] else "?"
    doc = f"  — {p['doc']}" if p["doc"] else ""
    return f"  {p['name']}{marker}: {p['type']}{doc}"


def parse_component_file(path: Path) -> dict | None:
    """
    Parse un fichier composant .tsx et retourne :
    {name, bpm_name, props, doc, anti_patterns}
    """
    source = path.read_text(encoding="utf-8", errors="ignore")

    # Chercher la première interface ou type alias Props exportée
    iface_m = re.search(r"export\s+(?:interface|type)\s+(\w+Props)\b", source)
    if not iface_m:
        return None

    iface_name = iface_m.group(1)
    # Nom du composant = fichier sans extension
    comp_name = path.stem

    # Choisir le bloc JSDoc le plus RICHE portant @component, où qu'il soit dans
    # le fichier. Beaucoup de composants ont DEUX blocs @component : un court
    # au-dessus de l'interface (sans @example) et le bloc complet au-dessus de la
    # fonction (avec @example/@props/@usage). Prendre celui avant l'interface
    # jetait l'exemple pour ~82 composants. On préfère donc le bloc qui contient
    # @example (sinon le plus long), pour aligner tous les composants sur le format
    # complet déjà servi par ceux dont le bloc complet précède l'interface.
    all_blocks = re.findall(r"/\*\*(.+?)\*/", source, re.DOTALL)
    component_blocks = [b for b in all_blocks if "@component" in b]
    if component_blocks:
        rich_blocks = [b for b in component_blocks if "@example" in b]
        chosen = max(rich_blocks or component_blocks, key=len)
        doc = parse_jsdoc(chosen)
    else:
        # Repli : ancien comportement (JSDoc juste avant l'interface).
        before = source[:iface_m.start()]
        jsdoc_m = re.search(r"/\*\*(.+?)\*/\s*$", before, re.DOTALL)
        doc = parse_jsdoc(jsdoc_m.group(1)) if jsdoc_m else ""

    # Détecter si c'est un type alias (export type) ou une interface
    is_type_alias = bool(re.match(r"export\s+type\s+", source[iface_m.start():iface_m.end() + 20]))
    if is_type_alias:
        # Déterminer si c'est une définition inline { ... } ou une union/intersection A | B
        # On cherche le premier '{' ou ';' après le nom du type (en ignorant les génériques)
        rest_after_name = source[iface_m.end():]
        first_brace = rest_after_name.find("{")
        first_semi = rest_after_name.find(";")
        if first_brace != -1 and (first_semi == -1 or first_brace < first_semi):
            # Type alias inline avec corps { ... } : traiter comme une interface
            props = parse_props_interface(source, iface_name)
        else:
            # Union/intersection ou référence externe : pas de props directes
            props = []
    else:
        props = parse_props_interface(source, iface_name)

    # Anti-patterns dans les commentaires
    #
    # ⚠️ On aspire une LIGNE d'un commentaire qui en fait souvent trois. Une
    # ligne du milieu ou de la fin est un FRAGMENT : ni sujet, ni contexte, et
    # parfois le terminateur `*/` en prime. Mesuré sur les 5 lignes `INTERDIT :`
    # publiées dans public/llms.txt — la doc que le Maker donne au modèle —
    # DEUX étaient de la prose amputée, dont :
    #
    #     INTERDIT : censé ne jamais faire. */
    #
    # qui est la 3ᵉ ligne de « Un zéro fabriqué est une valeur qui ment, et
    # c'est précisément ce qu'un total est censé ne jamais faire. » Illisible,
    # et présenté au modèle comme une règle.
    #
    # Deux garde-fous, tous deux dérivés de la FORME et non d'une liste :
    #
    # 1. une ligne qui COMMENCE par une minuscule est la suite d'une phrase
    #    entamée plus haut — donc un fragment. Les interdits réels commencent
    #    par une majuscule, un tiret de liste ou le mot INTERDIT ;
    # 2. le terminateur `*/` est retiré des lignes gardées : il n'appartient
    #    pas à la règle énoncée.
    #
    # Vérifié sur les quatre lignes réellement aspirées : les trois interdits
    # légitimes sont conservés, le seul fragment est écarté.
    anti = []
    for line in source.splitlines():
        if "INTERDIT" in line or "jamais" in line.lower() or "never" in line.lower():
            clean = re.sub(r"^\s*[/*]+\s*", "", line).strip()
            if clean and clean[0].islower():
                continue
            clean = clean.removesuffix("*/").strip()
            if clean and len(clean) < 120:
                anti.append(clean)

    return {
        "name":          comp_name,
        "iface":         iface_name,
        "props":         props,
        "doc":           doc,
        "anti_patterns": anti[:3],  # max 3
    }


def bpm_name(comp_name: str) -> str:
    """Button → button, MetricRow → metricRow, PlotlyChart → plotlyChart"""
    return comp_name[0].lower() + comp_name[1:]


def pascal_case(bpm_name: str) -> str:
    """button → Button, chatInterface → ChatInterface (camelCase → PascalCase)"""
    return bpm_name[0].upper() + bpm_name[1:] if bpm_name else ""


def extract_barrel_components(bpm_tsx_path: Path) -> list[str]:
    """
    Extrait la liste des noms bpm.* depuis le barrel (source de vérité).
    Retourne les noms camelCase : ['accordion', 'altairChart', ...].
    """
    source = bpm_tsx_path.read_text(encoding="utf-8", errors="ignore")
    names = []
    # wrap(Component) ou wrap<Props>(Component) → clé bpm
    for m in re.finditer(r"^\s+(\w+):\s*wrap(?:<[^>]+>)?\s*\(", source, re.MULTILINE):
        names.append(m.group(1))
    # Cas spéciaux non wrap() : spinner, tabs, page
    if "spinner:" in source and "spinner" not in names:
        names.append("spinner")
    if "tabs:" in source and "tabs" not in names:
        names.append("tabs")
    if re.search(r"^\s+page:\s*\(", source, re.MULTILINE) and "page" not in names:
        names.append("page")
    return sorted(set(names))


# ---------------------------------------------------------------------------
# Extraction depuis bpm.tsx (interfaces locales non wrappées)
# ---------------------------------------------------------------------------

def parse_bpm_tsx_local_interfaces(source: str) -> list[dict]:
    """
    Extrait les interfaces définies localement dans bpm.tsx
    (Page, Title, Metric, Table, Chat) avec leurs props.
    """
    results = []
    # Trouver toutes les interfaces exportées locales
    for m in re.finditer(r"export\s+interface\s+(\w+Props)\b", source):
        iface_name = m.group(1)
        props = parse_props_interface(source, iface_name)
        if props:
            comp_name = iface_name.replace("Props", "")
            results.append({
                "name":  comp_name,
                "iface": iface_name,
                "props": props,
                "doc":   "",
                "anti_patterns": [],
            })
    return results


# ---------------------------------------------------------------------------
# Génération llms.txt
# ---------------------------------------------------------------------------

HEADER_FULL = """\
# Blueprint Modular

> Typed UI components for data apps (dashboards, tables, charts, forms, maps), in React (`@blueprint-modular/core`) and Python (`blueprint-modular`), with a public read-only MCP server. Apache-2.0. Not affiliated with Palantir Blueprint (`@blueprintjs`).

This file is long. Fetch one page of the index below instead of reading it all, or call the MCP server: https://mcp.blueprint-modular.com/api/mcp (suggest_composition for a need, get_component for exact props, types and a compiled example).

{index}
# Version React (@blueprint-modular/core, npm) : {core_version}
# Version Python (blueprint-modular, PyPI)      : {python_version}
# Date    : {date}
# URL canonique : https://blueprint-modular.com/llms.txt
#
# Ce fichier est la référence machine de @blueprint-modular/core.
# Il est généré automatiquement depuis les sources TypeScript.
# À injecter dans le contexte de génération de code BPM.

## ARTEFACT CLAUDE / CHATGPT · HTML AUTONOME
Commencer par suggest_composition(need, target="html"). Exécuter le moteur dans l'environnement de création.
Sans MCP : https://blueprint-modular.com/artifacts/bpm-artifact.cjs ; node bpm-artifact.cjs --example
Puis node bpm-artifact.cjs spec.json > artifact.html. Les données restent locales. Vérifier le fichier hors ligne.
Rendu dynamique sans bundler : /artifacts/bpm.min.js fournit BlueprintModular.mount(element, spec).
Même spec en local et connecté. view.update(spec), view.refresh(load), view.context(). Embarquer le script hors ligne.
Tendance → lineChart ; catégories → barChart ; badge → children ; marge → delta "-1,2 pt".
Fournir un repère et son sens seulement si le brief les établit.

## IMPORT OBLIGATOIRE
import {{ bpm }} from '@blueprint-modular/core'
import '@blueprint-modular/core/dist/style.css'
INTERDIT : import {{ bpm.modal }} ou tout autre destructuring

## RÈGLES CRITIQUES
- 'use client' — en première ligne, une seule fois
- Modal — {{isOpen && bpm.modal({{ isOpen:true, onClose, title, children }})}} — TOUJOURS dans return()
- Graphiques des applications Next générées — bpm.plotlyChart
- Métriques — bpm.metricRow({{ children: <> {{bpm.metric(...)}} </> }})
- Table — prop render dans columns (pas renderCell) — jamais JSX dans data[]
- INTERDIT : renderCell — alias non supporté par Table.tsx ; utiliser render
- Spinner — size 'small'|'medium'|'large' — jamais 'md'/'sm'
- Toggle — prop value (booléen) — jamais checked
- Text — style={{{{ fontWeight:600 }}}} — jamais prop weight
- Routes — App Router UNIQUEMENT — jamais NextApiRequest/NextApiResponse
- Fetch — res.ok vérifié avant JSON.parse
- Data — Array.isArray(data) vérifié avant setItems(data)

"""

HEADER_CORE = """\
# Blueprint Modular — Agent Context File (CORE)
# Version React (@blueprint-modular/core, npm) : {core_version}
# Version Python (blueprint-modular, PyPI)      : {python_version}
# Date    : {date}
# Format compact pour modèles locaux (Qwen, Mistral)
# Composants essentiels uniquement — référence complète : blueprint-modular.com/llms.txt

## ARTEFACT CLAUDE / CHATGPT · HTML AUTONOME
Commencer par suggest_composition(need, target="html"). Exécuter le moteur dans l'environnement de création.
Sans MCP : https://blueprint-modular.com/artifacts/bpm-artifact.cjs ; node bpm-artifact.cjs --example
Puis node bpm-artifact.cjs spec.json > artifact.html. Les données restent locales. Vérifier le fichier hors ligne.
Rendu dynamique sans bundler : /artifacts/bpm.min.js fournit BlueprintModular.mount(element, spec).
Même spec en local et connecté. view.update(spec), view.refresh(load), view.context(). Embarquer le script hors ligne.
Tendance → lineChart ; catégories → barChart ; badge → children ; marge → delta "-1,2 pt".
Fournir un repère et son sens seulement si le brief les établit.

## IMPORT
import {{ bpm }} from '@blueprint-modular/core'
INTERDIT : import {{ bpm.modal }} ou tout destructuring

## RÈGLES ABSOLUES
- Modal : {{isOpen && bpm.modal({{ isOpen:true, onClose, title, children }})}} — TOUJOURS dans return()
- Graphiques des applications Next générées : bpm.plotlyChart
- Métriques : bpm.metricRow({{ children: <> {{bpm.metric(...)}} </> }})
- Table : render dans columns — jamais renderCell
- Spinner : size 'small'|'medium'|'large' — jamais 'md'/'sm'
- Toggle : prop value (booléen) — jamais checked
- Routes : App Router — NextResponse de 'next/server' — jamais NextApiRequest

"""

PATTERN_MODAL = '''
## PATTERN MODAL OBLIGATOIRE
```tsx
const [isOpen, setIsOpen] = useState(false)
const [form, setForm] = useState({ nom: '', valeur: 0 })
const [saving, setSaving] = useState(false)

const handleSave = async () => {
  setSaving(true)
  try {
    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (!res.ok) throw new Error('Erreur serveur')
    setIsOpen(false)
  } catch (e) { console.error(e) }
  finally { setSaving(false) }
}

// Dans return() :
{isOpen && bpm.modal({ isOpen: true, onClose: () => setIsOpen(false), title: 'Créer',
  children: (
    <>
      {bpm.input({ label: 'Nom', value: form.nom, onChange: (v) => setForm({ ...form, nom: v }) })}
      {bpm.button({ children: saving ? '...' : 'Enregistrer', onClick: handleSave, disabled: saving })}
    </>
  )
})}
```
'''

PATTERN_ROUTES = '''
## ROUTES API — App Router uniquement
```ts
// app/api/items/route.ts
import { NextResponse } from 'next/server'
export async function GET() {
  return NextResponse.json([])
}
export async function POST(req: Request) {
  const body = await req.json()
  return NextResponse.json({ success: true, data: body })
}
// INTERDIT : NextApiRequest / export default dans app/api/
```
'''


def component_index(names: list[str]) -> str:
    """Index court du catalogue : une page Markdown par composant, décrite en anglais."""
    described = json.loads((REPO_ROOT / "lib/mcp/descriptions-en.json").read_text(encoding="utf-8"))
    lines = [
        f"- [bpm.{name}](https://blueprint-modular.com/composants/{name.lower()}.md): {described[name.lower()]}"
        for name in sorted(names, key=str.lower)
        if name.lower() in described
    ]
    return "## Components\n\n" + "\n".join(lines) + "\n"


def semantic_lines(bpm_key: str) -> list[str]:
    """Lignes @semantic/@guidance depuis la couche sémantique curée (si présente)."""
    sem = SEMANTICS.get(bpm_key.lower())
    if not sem:
        return []
    parts = [f"role={sem['semanticRole']}", f"frame={sem['frame']}"]
    ind = sem.get("indicator")
    if ind:
        parts.append("type=" + ",".join(ind["indicatorType"]))
        parts.append(f"direction={ind['directionality']}")
        parts.append(f"temporalite={ind['temporality']}")
    parts.append(f"status={sem['status']}")
    g = sem.get("agentGuidance", {})
    guidance = g.get("use", "")
    if g.get("pairWith"):
        guidance += " Associer : " + ", ".join(g["pairWith"]) + "."
    if g.get("avoid"):
        guidance += " Éviter : " + g["avoid"]
    return [
        "@semantic " + " ".join(parts),
        "@guidance " + guidance.strip(),
        *("@hint " + hint for hint in sem.get("contextHints", [])),
    ]


def format_component_full(comp: dict) -> str:
    name = comp.get("bpm_name") or bpm_name(comp["name"])
    lines = [f"## bpm.{name}"]
    if comp["doc"]:
        lines.append(comp["doc"])
    if comp.get("internal"):
        lines.append("@internal Référence interne uniquement, aucun appel public sur bpm.")
    else:
        lines.extend(semantic_lines(name))
    lines.append("```")
    for p in comp["props"]:
        lines.append(format_prop(p))
    lines.append("```")
    if comp["anti_patterns"]:
        for ap in comp["anti_patterns"]:
            lines.append(f"INTERDIT : {ap}")
    lines.append("")
    return "\n".join(lines)


def format_component_core(comp: dict) -> str:
    name = comp.get("bpm_name") or bpm_name(comp["name"])
    required = [p for p in comp["props"] if p["required"]]
    optional = [p for p in comp["props"] if not p["required"]][:4]  # max 4 optionnels
    parts = [f"bpm.{name}({{"]
    for p in required:
        parts.append(f"  {p['name']}*: {p['type']}")
    for p in optional:
        parts.append(f"  {p['name']}?: {p['type']}")
    parts.append("})")
    return "\n".join(parts)


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(description="Génère llms.txt depuis les sources TypeScript")
    parser.add_argument("--dry-run", action="store_true", help="Affiche sans écrire")
    parser.add_argument("--verbose", action="store_true", help="Détails des composants parsés")
    args = parser.parse_args()

    core_version   = get_core_version()
    python_version = get_python_version()
    today   = date.today().isoformat()

    # --- Barrel = source de vérité : extraire les noms bpm.* ---
    barrel_names = extract_barrel_components(BPM_TSX)
    if args.verbose:
        print(f"Barrel : {len(barrel_names)} composants")

    # --- Pour chaque nom barrel, résoudre le fichier et parser ---
    components = []
    skipped = []
    bpm_source_text = BPM_TSX.read_text(encoding="utf-8", errors="ignore")
    page_source_text = (COMP_DIR / "Page.tsx").read_text(encoding="utf-8", errors="ignore")

    for bpm_key in barrel_names:
        if bpm_key in EXCLUDE:
            skipped.append(bpm_key)
            continue

        if bpm_key == "page":
            components.append({
                "name": "Page",
                "bpm_name": "page",
                "props": parse_props_interface(page_source_text, "PageProps"),
                "doc": '@description Conteneur page (core). @example bpm.page({ children: bpm.title({ children: "Rapport" }) })',
                "anti_patterns": [],
            })
            continue
        if bpm_key == "title":
            tp = parse_props_interface(bpm_source_text, "TitleProps")
            # Title local core : seule interface TitleProps à props minimales (avant tout import ambigu)
            components.append({
                "name": "Title",
                "bpm_name": "title",
                "props": tp,
                "doc": '@description Titre h1 minimal avec children uniquement. @example bpm.title({ children: "Rapport" })',
                "anti_patterns": [],
            })
            continue
        if bpm_key == "chat":
            components.append({
                "name": "Chat",
                "bpm_name": "chat",
                "props": parse_props_interface(bpm_source_text, "ChatProps"),
                "doc": '@description Chat Ollama local ou démonstration fermée avec réponses fournies. @example bpm.chat({ mode: "demo", demoAnswers: { "Statut ?": "Prêt." } })',
                "anti_patterns": [],
            })
            continue
        if bpm_key == "toast":
            components.append({
                "name": "Toast",
                "bpm_name": "toast",
                "props": [
                    {"name": "message", "type": "string", "required": True, "doc": "Texte principal"},
                    {"name": "type", "type": "string", "required": True, "doc": "success | error | warning | info"},
                    {"name": "title", "type": "string | null", "required": True, "doc": ""},
                    {"name": "pageName", "type": "string | null", "required": True, "doc": ""},
                    {"name": "pageIcon", "type": "string | null", "required": True, "doc": "SVG de confiance uniquement"},
                    {"name": "id", "type": "number", "required": True, "doc": "Clé React"},
                    {"name": "onClose", "type": "() => void", "required": True, "doc": "Fermeture"},
                ],
                "doc": '@description Notification visuelle. En application, préférer ToastProvider et useToast(). '
                       '@example bpm.toast({ id: 1, type: "success", message: "Enregistré", title: null, '
                       'pageName: null, pageIcon: null, onClose: dismiss })',
                "anti_patterns": [],
            })
            continue

        # Mapping barrel key → nom de fichier (PascalCase)
        file_stem = pascal_case(bpm_key)
        # Cas particuliers (alias ou nom différent)
        alias_map = {
            "titleBpm": "Title",
            "title1": "Title",
            "title2": "Title",
            "title3": "Title",
            "title4": "Title",
            "crud": "CrudPage",
            "free": "FreeZone",
            "selectbox": "Selectbox",
            "nfcBadge": "NfcBadge",
            "qrCode": "QRCode",
            "fab": "FAB",
            "html": "Html",
            "empty": "Empty",
            "aiQueryBar": "AIQueryBar",
            "plcConnector": "PLCConnector",
        }
        file_stem = alias_map.get(bpm_key, file_stem)
        tsx_file = COMP_DIR / f"{file_stem}.tsx"
        if not tsx_file.exists():
            # Composant sans fichier dédié ou nom différent : entrée minimale
            components.append({
                "name": file_stem,
                "bpm_name": bpm_key,
                "props": [],
                "doc": f"Composant bpm.{bpm_key} — voir @blueprint-modular/core ou BPM_API.md.",
                "anti_patterns": [],
            })
            if args.verbose:
                print(f"  [MIN] bpm.{bpm_key} — pas de fichier {tsx_file.name}")
            continue
        comp = parse_component_file(tsx_file)
        if comp is None:
            components.append({
                "name": file_stem,
                "bpm_name": bpm_key,
                "props": [],
                "doc": f"Composant bpm.{bpm_key} — interface non parsée (voir BPM_API.md).",
                "anti_patterns": [],
            })
            if args.verbose:
                print(f"  [MIN] bpm.{bpm_key} — interface non parsée")
            continue
        comp["bpm_name"] = bpm_key
        if bpm_key in ("title1", "title2", "title3", "title4"):
            lv = bpm_key[-1]
            comp["props"] = [p for p in comp["props"] if p["name"] != "level"]
            comp["doc"] = (
                f"@component bpm.{bpm_key} @description Titre de niveau {lv} implicite, ne pas passer level. "
                f'@example bpm.{bpm_key}({{ children: "Résultats" }})'
            )
        elif bpm_key == "titleBpm":
            comp["doc"] = re.sub(r"bpm\.title\b", "bpm.titleBpm", comp["doc"])
        elif bpm_key == "crud":
            comp["doc"] = re.sub(r"bpm\.crudPage\b", "bpm.crud", comp["doc"])
        elif bpm_key == "free":
            comp["doc"] = (
                "@description Zone nommée qui isole les erreurs de rendu de ses enfants et borne leur largeur. "
                '@example bpm.free({ name: "Overview", children: bpm.title({ children: "Synthèse" }) })'
            )
        elif bpm_key == "dataExplorer":
            # L'union discriminée est exposée par une seule entrée publique.
            # Lire les deux interfaces sans rendre leurs clés interchangeables.
            classic, analytics = (
                parse_props_interface((COMP_DIR / f"{stem}.tsx").read_text(encoding="utf-8"), stem + "Props")
                for stem in ("DataExplorerClassic", "DataExplorerAnalytics")
            )
            variants = {"classique": classic, "analytics": analytics}
            by_name = {}
            for mode, props in variants.items():
                for prop in props:
                    by_name.setdefault(prop["name"], {})[mode] = prop
            for name, modes in by_name.items():
                if modes.get("classique") == modes.get("analytics"):
                    comp["props"].append(modes["classique"])
                    continue
                notes = []
                for mode, prop in modes.items():
                    required = "requis" if prop["required"] else "optionnel"
                    notes.append(f"{mode} ({required})")
                comp["props"].append({
                    "name": name,
                    "type": " | ".join(dict.fromkeys(prop["type"] for prop in modes.values())),
                    "required": False,
                    "doc": " | ".join(notes),
                })
            comp["doc"] = (
                "@description Explorateur de données. Omettre mode pour le tableau classique. "
                'Avec mode "analytics", fournir columns de type ExplorerAnalyticsColumn[]. '
                '@example bpm.dataExplorer({ data: [{ mois: "Mai", ventes: 20 }], searchable: true }) '
                "@associated bpm.table, bpm.filterPanel, bpm.barChart @parent bpm.page, bpm.pageLayout, bpm.card "
                "@forbidden Petite liste statique — utiliser bpm.table"
            )
        components.append(comp)
        if args.verbose:
            print(f"  [OK] bpm.{bpm_key} — {len(comp['props'])} props")

    # --- Composants extras (présents dans components/bpm/ mais hors barrel) ---
    extras_added = 0
    for bpm_key, file_stem in EXTRA_COMPONENTS.items():
        if any((c.get("bpm_name") or bpm_name(c["name"])) == bpm_key for c in components):
            continue  # déjà couvert par le barrel
        tsx_file = COMP_DIR / f"{file_stem}.tsx"
        if not tsx_file.exists():
            if args.verbose:
                print(f"  [SKIP] extra bpm.{bpm_key} — fichier {tsx_file.name} absent")
            continue
        comp = parse_component_file(tsx_file)
        if comp is None:
            components.append({
                "name": file_stem,
                "bpm_name": bpm_key,
                "props": [],
                "doc": f"Composant {file_stem} — interface non parsée.",
                "anti_patterns": [],
            })
        else:
            comp["bpm_name"] = bpm_key
            components.append(comp)
        components[-1]["internal"] = True
        extras_added += 1
        if args.verbose:
            print(f"  [EXTRA] bpm.{bpm_key} — {file_stem}.tsx")

    print(f"Générés : {len(components)} composants ({len(skipped)} exclus, {extras_added} extras)")

    # --- Générer llms.txt complet ---
    full_lines = [HEADER_FULL.format(
        core_version=core_version, python_version=python_version, date=today, index=component_index(barrel_names))]
    full_lines.append("## COMPOSANTS\n")
    for comp in components:
        full_lines.append(format_component_full(comp))
    full_lines.append(PATTERN_MODAL)
    full_lines.append(PATTERN_ROUTES)
    full_lines.append("""
## VERSIONED OBJECTS (separate /objects entry)
Earth composition: PlanetObject and ModularObject accept an optional earth object, completed from DEFAULT_EARTH_LAYERS. EarthControls is the shared controlled editor. lighting is day, night or coordinated; forced views ignore sunAzimuth, coordinated shading aligns night lights with the Sun. Independent clouds (cloudCoverage/cloudOpacity 0–1, cloudSpeed/cloudEvolution 0–3), atmosphere (intensity 0–2), lights (intensity 0–3), auroras (intensity 0–2). A zero cloud rate freezes that relative motion without rewinding. Global pause/reduced-motion freezes every clock. Optional earth fields survive exact .modular.json references; only earth@2.0.0 accepts them. Ship compact/earth-night.webp and earth-night-manifest.json with CC BY 4.0 credit. No ephemeris or live weather; custom compositions have no generic day-poster substitute. See packages/core/OBJECTS.md.
`@blueprint-modular/core/objects` exports ModularObject and PlanetObject. Universe 2.0.0 includes eight planets, Sun and Moon with photorealistic/illustration variants, rotating surface textures, independent clouds and depth-tested rings. Use playing, speed (0.1–3), interactive and thumbnail props. Copy dist/assets/objects to public/objects; retain source credits. Version 1.0.0 vectors are unchanged. See packages/core/OBJECTS.md for installation, community contributions and the pinned Maker attachment contract. This is not an additional bpm.* namespace.

Universe living-object update: the Universe and legacy vectors expose 28 objects, including io, europa, ganymede, callisto, titan, enceladus, titania and triton (version 2.0.0 only). `MODULAR_OBJECTS` keeps the original 20 immutable v1 definitions. Source maps: six from NASA 3D Resources; Titania from Celestia contributors under CC BY-SA 4.0, Triton under CC BY 3.0; illustration uses procedural drawn shading. Preserve per-object provenance. Earth clouds now form and dissipate locally; the Sun shows one textured plasma eruption growing from its limb and dissipating over an 18-second shape cycle and evolving surface brightness. These are accelerated artistic cycles, not physical simulation. No added textures, particles or video. Atmospheric time and rotation pause together. Runtime maps are compact WebP, loaded only on entering view; thumbnails are fixed. GPU ceilings: 512px/24fps desktop, 320px/18fps constrained. Software: 288px/12fps, 224px/12fps constrained. Copy the current dist/assets/objects into public/objects after upgrading core. See packages/core/OBJECTS.md.
Weather 1.0.0: `WeatherObject`, `WEATHER_IDS`, `WEATHER_OBJECTS` and `isWeatherId` are exported from the separate /objects entry. Six IDs: weather-sun, weather-fair, weather-overcast, weather-rain, weather-storm, weather-snow. Photorealistic and painted illustration materials for the cloud and clear-weather sun are original AI-assisted assets, redistributed with attribution under Apache-2.0. Local cloud shape and density evolve; precipitation falls and fades; lightning forms at 1 s and dissipates by 2.8 s once per 24 s in selected views of CSS width ≥ 280 px, including constrained mobile; fixed storm posters show a lightning channel. The clear-weather sun keeps its disc anchored while irregular atmospheric sectors extend, lose density and resolve, with one fine caustic as secondary detail. Fixed thumbnails, lazy 512px WebP material, paused/offscreen/reduced-motion clocks stop. Software ceilings: 320px/18fps desktop, 224px/12fps constrained. Copy dist/assets/objects to public/objects. Exact weather references use version 1.0.0, not the Universe version 2.0.0; Maker must carry the matching weather parser and renderer. See docs/object-families.md, docs/weather-atmospheres.md and docs/previews/weather-sun/. Visual quality is pending live-browser approval; these are draft assets, not an npm release.
Water 1.0.0: `WaterObject`, `WATER_IDS`, `WATER_OBJECTS` and `isWaterId` are exported from /objects. IDs: water-wave, water-ripple, water-waterfall, water-whirlpool. Each has photorealistic and painted materials generated for the family, with exact prompt, authorship, transformations and hashes in water-v1/generation.json and manifest.json. A procedural alpha/depth/foam field changes shape locally over a seamless 12 s cycle; this is not poster translation or a physical fluid simulation. Fixed thumbnails load one poster. A selected visible view loads one 384px material plus the lazy renderer, with 320px/18fps desktop and 224px/12fps constrained caps. Pause, hidden page, offscreen and reduced-motion stop the only clock. Exact references use 1.0.0 and Maker must package only the chosen poster/material plus credits. See docs/previews/water/README.md. Live-browser and physical-device approval remain required; these are draft candidates, not an npm release.
Flora and Materials 1.0.0: their exact IDs remain resolvable for backward compatibility, but both families are withdrawn from `DISCOVERABLE_OBJECTS` after visual rejection on 14 September 2026. Do not offer them in pickers or new generations until a new visual review approves a redesign. Existing pinned references remain data-only and packageable.
Flags candidate 1.0.0: FlagObject, FlagControls, FlagArtworkLayer and FLAG_DESIGNS expose 311 reviewed motifs including 50 US states and EU. Flat/waving, photorealistic/illustration, transparent/midnight/paper; data-only FlagSettings with artwork/fabric/lighting/pole layers. Copy dist/assets/objects/flags-v1 with per-asset notices. Excluded from default discovery pending live visual review; coverage is not all countries or organizations. See docs/flags.md.

Science 1.0.0: ScienceObject, ScienceControls, SCIENCE_IDS and the 118-element ELEMENTS model are exported from /objects. IDs: science-periodic-table, science-atom, science-element-card, science-comparator, science-molecule. Styles: midnight, paper, transparent. AtomicOrbitalLayer, AtomicDensityLayer, AtomSphereLayer and MoleculeLayer are background-free composable SVG groups. Atomic settings select orbitals/density/sphere, a subshell, visibility and opacity. The default analytical view separates sourced neutral electron configurations from a hydrogenic one-electron basis (xz section, m=0), NOT a total multi-electron atomic density. The molecular library includes four unchanged experimental NIST geometries and an extended PubChem3D computed-conformer catalog. Search names/formulas; moleculeFormula and recognizeMolecule return formula candidates and connectivity matches, NOT stereochemical or chemical validity. Data-only custom graphs support 48 atoms/96 bonds, ten elements and finite angstrom coordinates. Optional molecule.motion (default false), motionSpeed .25–2: gentle viewpoint oscillation only, no coordinate deformation; paused offscreen/hidden/reduced-motion/thumbnail, 12–18 fps. All settings roundtrip through .modular.json → Maker chat → AppSpec → generated app, with the same controls and renderer. See docs/scientific-composition.md and docs/previews/science/README.md for provenance, scientific limits and measured budgets.

Titania and Triton: initial NASA maps with large black unmapped regions were rejected during visual review. Their replacement maps come from CelestiaContent and retain CC BY-SA 4.0 (Titania) / CC BY 3.0 (Triton), including the compact textures and both derived posters. Full authors, source links and changes ship in ATTRIBUTION.txt and moon-manifest.json. Unobserved regions remain neutral rather than invented terrain.
""")
    full_content = "\n".join(full_lines)

    # --- Générer llms-core.txt compact ---
    core_comps = [c for c in components if (c.get("bpm_name") or bpm_name(c["name"])) in CORE_COMPONENTS]
    core_lines = [HEADER_CORE.format(core_version=core_version, python_version=python_version, date=today)]
    core_lines.append("## COMPOSANTS ESSENTIELS\n")
    for comp in core_comps:
        core_lines.append(format_component_core(comp))
        core_lines.append("")
    core_lines.append(PATTERN_MODAL)
    core_content = "\n".join(core_lines)

    print(f"llms.txt      : {len(full_content):,} chars — {len(components)} composants")
    print(f"llms-core.txt : {len(core_content):,} chars — {len(core_comps)} composants")

    if args.dry_run:
        print("\n--- llms-core.txt preview ---")
        print(core_content[:2000])
        return

    # --- Écrire les fichiers ---
    OUT_FULL.parent.mkdir(parents=True, exist_ok=True)
    OUT_FULL.write_text(full_content, encoding="utf-8")
    OUT_CORE.write_text(core_content, encoding="utf-8")
    print(f"Écrit : {OUT_FULL}")
    print(f"Écrit : {OUT_CORE}")


if __name__ == "__main__":
    main()

