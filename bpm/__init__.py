"""
BPM — Blueprint Modular runtime.
Registry $ (refs réactives) et @ (inscription / décorateurs).
APIs composants (title, button, write, metric, etc.) pour bpm run app.py.
"""
__version__ = "0.1.63"

from typing import Any, Callable, Optional, TypeVar, Union

# --- Rendu : nœuds collectés pendant l'exécution du script ---
_current_nodes: list[dict[str, Any]] = []
_rerun_requested = False


class SessionState(dict):
    """État persisté entre les runs (équivalent session_state)."""

    def __getattr__(self, key: str) -> Any:
        try:
            return self[key]
        except KeyError:
            raise AttributeError(key)

    def __setattr__(self, key: str, value: Any) -> None:
        self[key] = value


# État de session partagé (une session par processus pour l'instant)
session_state = SessionState()


def _node(typ: str, **props: Any) -> None:
    _current_nodes.append({"type": typ, "props": props})


def get_current_nodes() -> list[dict[str, Any]]:
    """Retourne la liste des nœuds du run en cours (usage interne serveur)."""
    return list(_current_nodes)


def reset_current_nodes() -> None:
    """Réinitialise la liste des nœuds (usage interne serveur)."""
    global _current_nodes, _rerun_requested
    _current_nodes = []
    _rerun_requested = False


def rerun() -> None:
    """Demande un re-run du script (après interaction)."""
    global _rerun_requested
    _rerun_requested = True


def rerun_requested() -> bool:
    """Indique si rerun() a été appelé (usage interne serveur)."""
    return _rerun_requested


# --- APIs composants (enregistrent un nœud de rendu) ---
def title(text: str, level: int = 1) -> None:
    _node("title", text=text, level=level)


def write(text: str) -> None:
    _node("write", text=str(text))


def markdown(text: str) -> None:
    """Affiche du contenu Markdown (titres, listes, code, liens). Utilisez ``---`` sur une ligne pour une ligne horizontale."""
    _node("markdown", text=text)


def button(label: str, key: Optional[str] = None) -> bool:
    """Retourne True si le bouton a été cliqué (côté serveur, après re-run)."""
    _node("button", label=label, key=key or f"btn_{len(_current_nodes)}")
    return session_state.get(f"_clicked_{key or f'btn_{len(_current_nodes)-1}'}") is True


def _plain(value: Any) -> Any:
    """Valeur Python d'un scalaire NumPy : df["x"].sum() rend un np.int64, pas un int."""
    if not hasattr(value, "dtype") or getattr(value, "ndim", None) != 0:
        return value
    kind = getattr(value.dtype, "kind", "")
    if kind in ("m", "M"):  # en nanosecondes, .item() rend un entier au lieu d'une date
        value = value.astype("datetime64[us]" if kind == "M" else "timedelta64[us]")
    elif kind == "f" and value.dtype.itemsize < 8:  # float32 : 1.1, pas 1.100000023841858
        return float(str(value))
    return value.item()


def _is_missing(value: Any) -> bool:
    """None, NaN, et les cellules vides de pandas (NaT, NA)."""
    if value is None:
        return True
    try:
        return bool(value != value)
    except TypeError:  # pd.NA refuse d'être vrai ou faux
        return True
    except ValueError:  # un tableau
        return False


def _instrument_number(value):
    import math
    value = _plain(value)
    if ((type(value) is int and abs(value) <= 2**53 - 1) or
            (type(value) is float and math.isfinite(value))):
        return value
    raise ValueError(f"Expected a finite number, got {value!r}")


def _instrument_value(value):
    if not isinstance(value, list):
        return _instrument_number(value)
    if not all(isinstance(point, dict) for point in value):
        raise ValueError("Expected a list of trajectory points")
    return [dict(t=_instrument_number(point.get("t")), v=_instrument_number(point.get("v")))
            for point in value]


def _comparison(context):
    """Transport only the supported Core fields. React evaluates the comparison once."""
    if context is None:
        return {}
    if not isinstance(context, dict) or set(context) - {
        "reference", "direction", "neutralBand", "measures", "normalRange", "severeGap"
    }:
        raise ValueError("Unsupported comparison context")
    out = {}
    for key in ("reference", "neutralBand", "severeGap"):
        if key in context:
            out[key] = _instrument_number(context[key])
    if "direction" in context:
        if not isinstance(context["direction"], str):
            raise ValueError("Expected a direction string")
        out["direction"] = context["direction"]
    if "normalRange" in context:
        bounds = context["normalRange"]
        if not isinstance(bounds, (list, tuple)) or len(bounds) != 2:
            raise ValueError("Expected two bounds")
        out["normalRange"] = [_instrument_number(n) for n in bounds]
    if "measures" in context:
        pair = context["measures"]
        if not isinstance(pair, dict) or set(pair) != {"observed", "target"}:
            raise ValueError("Declare observed and target together")
        out["measures"] = {}
        for role, basis in pair.items():
            if (not isinstance(basis, dict) or set(basis) != {"unit", "period", "source", "quality"}
                    or not all(isinstance(v, str) for v in basis.values())):
                raise ValueError("Expected unit, period, public source label and quality")
            out["measures"][role] = dict(basis)
    return {"context": out}


def _axis_value(value: Any) -> Any:
    """Valeur affichable. Un jour donné en objet date, datetime à minuit ou Timestamp s'écrit AAAA-MM-JJ."""
    from datetime import date, datetime, time

    value = _plain(value)
    if _is_missing(value) or not isinstance(value, date):
        return value
    if isinstance(value, datetime) and (value.time() != time() or value.tzinfo):
        return value
    return value.strftime("%Y-%m-%d") if value.year >= 1000 else value.isoformat()[:10]


def _civil_date_axis(value: Any) -> str:
    from datetime import date

    if isinstance(value, str):
        try:
            if date.fromisoformat(value).isoformat() == value:
                return value
        except ValueError:
            pass
    raise ValueError(f"line_chart: x must be a number or a YYYY-MM-DD date, got {value!r}")


def line_chart(data: list[dict], *, context: Optional[dict] = None) -> None:
    """Plot finite y values against numbers or YYYY-MM-DD civil dates on one axis.

    Without a comparison, civil dates are distinct and plotted chronologically.
    Comparison series go to Core in the supplied order for its judgment.
    A missing y (None, NaN or an empty pandas cell) leaves a gap in the line.
    """
    if not isinstance(data, list) or not all(isinstance(row, dict) for row in data):
        raise ValueError("Expected a list of points")
    xs = [_axis_value(row.get("x")) for row in data]
    civil_dates = bool(data) and isinstance(xs[0], str)
    parse_x = _civil_date_axis if civil_dates else _instrument_number
    if any(hasattr(x, "isoformat") and not _is_missing(x) for x in xs):
        raise ValueError("line_chart: x must be a day without time or time zone; use .dt.strftime('%Y-%m-%d')")
    points = [dict(x=parse_x(x), y=None if "y" in row and _is_missing(row["y"]) else _instrument_number(row.get("y")))
              for x, row in zip(xs, data)]
    if civil_dates and context is None:
        if len({point["x"] for point in points}) != len(points):
            raise ValueError("Expected distinct civil dates")
        points.sort(key=lambda point: point["x"])
    _node("lineChart", data=points, **_comparison(context))


class _MetricRef:
    """Reference to one emitted metric, scoped to this render."""

    __slots__ = ("node",)

    def __init__(self, node: dict[str, Any]) -> None:
        self.node = node

    def __bool__(self) -> bool:
        # A metric is never a click or an event.
        return False


def _metric_scalar(value: Any):
    """Display-only scalars must survive a strict JSON round trip to JavaScript."""
    from decimal import Decimal
    import math
    value = _plain(value)
    if isinstance(value, str):
        return value if value.strip() else None
    if isinstance(value, bool):
        return None
    if isinstance(value, int):
        return str(value) if abs(value) > 2**53 - 1 else value
    if isinstance(value, float) and math.isfinite(value):
        return value
    if isinstance(value, Decimal) and value.is_finite():
        return str(value)
    return None


def metric(
    label: str,
    value: Any,
    delta: Optional[Any] = None,
    *,
    name: Optional[str] = None,
    context: Optional[dict] = None,
) -> _MetricRef:
    """Affiche une valeur ou le dernier relevé d'une série {t, v} (t en millisecondes).

    Avec un contexte, Core évalue la comparaison. Le nom permet de référencer
    la métrique dans le chat via $metric:name ou @name.
    """
    props: dict[str, Any] = {"label": str(label), "value": value, "delta": delta}
    if name is not None:
        if not isinstance(name, str):
            raise ValueError("Expected a metric name string")
        props["name"] = name
    if context is not None:
        props["value"] = _instrument_value(value)
        if delta is not None:
            raise ValueError("Use the comparison context alone to avoid conflicting deltas")
        props.update(_comparison(context))
    else:
        props["value"] = _metric_scalar(value)
        if isinstance(value, list) and value:
            try:
                props["value"] = _instrument_value(value)
            except ValueError:
                props["value"] = None
        props["delta"] = _metric_scalar(delta)
        if props["value"] is None or (isinstance(value, str) and value.strip() == "—"):
            props.update(value="—", delta=None, unavailable="value")
        elif delta is not None and props["delta"] is None and not isinstance(delta, str):
            props["unavailable"] = "delta"
    _node("metric", **props)
    return _MetricRef(_current_nodes[-1])


def metric_row(metrics: list[_MetricRef]) -> None:
    """Group just-emitted metrics in order, preserving each existing node once.

    bpm.metric_row([bpm.metric("A", 1), bpm.metric("B", 2)])
    """
    if not isinstance(metrics, list) or not metrics:
        raise ValueError("Expected a non-empty list of metrics")
    start = len(_current_nodes) - len(metrics)
    if start < 0 or any(
        not isinstance(ref, _MetricRef) or ref.node is not _current_nodes[start + i]
        or ref.node["type"] != "metric"
        for i, ref in enumerate(metrics)
    ):
        raise ValueError("Use the latest consecutive metrics in their original order")
    _current_nodes[start:] = [{"type": "metrics_row", "props": {"metrics": _current_nodes[start:]}}]


# Existing bilingual module examples use the JavaScript spelling.
metricRow = metric_row


# --- Composants métier (registrent le type de nœud canonique du core React) ---
# Les paramètres sont snake_case (Python) ; les props de nœud sont camelCase pour
# coller 1:1 aux composants @blueprint-modular/core (warningAbove, showValue, …).

def badge(label: str, *, variant: str = "default") -> None:
    """Badge / étiquette colorée (variant: success, warning, error, info, default)."""
    _node("badge", children=str(label), variant=variant)


def progress(
    value: Union[float, list[dict[str, float]]],
    max: float = 100,
    *,
    label: Optional[str] = None,
    show_value: bool = False,
    context: Optional[dict] = None,
) -> None:
    """Affiche un nombre ou l'observation courante d'une série {t, v} (t en millisecondes)."""
    _node("progress", value=_instrument_value(value), max=_instrument_number(max),
          label=label, showValue=show_value, **_comparison(context))


def live_gauge(
    value: float,
    min: float = 0,
    max: float = 100,
    *,
    warning_above: Optional[float] = None,
    critical_above: Optional[float] = None,
    label: Optional[str] = None,
    size: str = "md",
) -> None:
    """Jauge demi-cercle avec aiguille et zones colorées (seuils warning/critical)."""
    _node(
        "liveGauge",
        value=value,
        min=min,
        max=max,
        warningAbove=warning_above,
        criticalAbove=critical_above,
        label=label,
        size=size,
    )


def status_tracker(
    stages: list[Any],
    *,
    direction: str = "vertical",
    compact: bool = False,
) -> None:
    """Suivi de statut en étapes. stages: liste de (label, status) ou de dicts {label, status}.

    status ∈ completed | current | pending | error. Un dict accepte aussi date (ISO) :
    une date seule, "2026-07-02", s'affiche sans heure.
    """
    norm = [
        s if isinstance(s, dict) else {"label": s[0], "status": s[1]}
        for s in stages
    ]
    _node("statusTracker", stages=norm, direction=direction, compact=compact)


def approval_flow(steps: list[Any], *, direction: str = "vertical") -> None:
    """Flux de validation multi-étapes. steps: liste de (approver, role, status) ou de dicts.

    status ∈ approved | pending | rejected.
    """
    norm = []
    for i, s in enumerate(steps):
        if isinstance(s, dict):
            norm.append({"id": str(s.get("id", i + 1)), **s})
        else:
            norm.append(
                {"id": str(i + 1), "approver": s[0], "role": s[1], "status": s[2]}
            )
    _node("approvalFlow", steps=norm, direction=direction)


def activity_feed(
    activities: list[Any],
    *,
    compact: bool = False,
    max_items: Optional[int] = None,
) -> None:
    """Flux chronologique d'activités. activities: liste de (actor, action, target, color?) ou de dicts.

    Chaque entrée : actor, action, target, timestamp (ISO), color? (success|warning|…).
    """
    from datetime import datetime, timezone

    norm = []
    for i, a in enumerate(activities):
        if isinstance(a, dict):
            norm.append({"id": str(a.get("id", i + 1)), **a})
        else:
            norm.append(
                {
                    "id": str(i + 1),
                    "actor": a[0],
                    "action": a[1],
                    "target": a[2],
                    "color": a[3] if len(a) > 3 else None,
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                }
            )
    _node("activityFeed", activities=norm, compact=compact, maxItems=max_items)


def anomaly_alert(
    *,
    expected: Any,
    actual: Any,
    title: Optional[str] = None,
    severity: str = "warning",
) -> None:
    """Alerte d'anomalie : valeur attendue vs réelle (severity: info | warning | critical)."""
    _node(
        "anomalyAlert",
        title=title,
        expected=expected,
        actual=actual,
        severity=severity,
    )


def _day_columns(rows: list) -> list:
    """Une colonne de jours ne montre pas minuit : pandas n'a qu'un type pour les deux."""
    from datetime import datetime

    if not all(isinstance(row, dict) for row in rows):
        return rows
    seen: dict[Any, bool] = {}
    for row in rows:
        for key, value in row.items():
            value = _plain(value)
            if isinstance(value, datetime) and not _is_missing(value):
                seen[key] = seen.get(key, True) and isinstance(_axis_value(value), str)
    days = {key for key, whole in seen.items() if whole}
    if not days:
        return rows
    return [{key: _axis_value(value) if key in days else value for key, value in row.items()} for row in rows]


def table(data: Any) -> None:
    """Accepte une liste de dicts ou un objet avec .to_dict('records').

    Les nombres suivent la langue de la page. Une colonne d'identifiants
    (id, code, zip, ref…) garde ses chiffres tels quels, comme tout texte.
    """
    if hasattr(data, "to_dict"):
        rows = data.to_dict("records")
    elif isinstance(data, list) and data and isinstance(data[0], dict):
        rows = data
    else:
        rows = list(data) if data else []
    _node("table", rows=_day_columns(rows))


def data_explorer(data: list[dict], *, columns: Optional[list[dict]] = None,
                  mode: str = "classic", page_size: Optional[int] = None,
                  exportable: bool = False) -> None:
    """Explore flat rows locally. Explicit columns limit which values reach the browser.

    Empty pandas cells (NaN, NaT, NA) stay empty; days may be date objects.
    """
    import math
    from datetime import date, datetime

    if mode not in ("classic", "analytics") or not isinstance(exportable, bool):
        raise ValueError("Invalid explorer mode or export option")
    if mode == "analytics" and (page_size is not None or exportable or not columns):
        raise ValueError("Analytics requires typed columns and has no CSV or page size option")
    if page_size is not None and (type(page_size) is not int or not 1 <= page_size <= 2**53 - 1):
        raise ValueError("Expected a positive safe integer page size")
    if not isinstance(data, list) or not all(isinstance(row, dict) for row in data):
        raise ValueError("Expected a list of records")

    def valid_key(key):
        return isinstance(key, str) and bool(key.strip()) and key not in ("__proto__", "constructor", "prototype")

    if columns is None:
        keys = list(dict.fromkeys(key for row in data for key in row))
        if not all(valid_key(key) for key in keys):
            raise ValueError("Expected non-empty field names")
        columns = [dict(key=key, label=key, sortable=True) for key in keys]
    elif not isinstance(columns, list) or not columns:
        raise ValueError("Expected non-empty columns")
    analytics = mode == "analytics"
    types = ("string", "number", "date", "enum") if analytics else ("text", "number", "date", "badge")
    result = []
    seen = set()
    for col in columns:
        if not isinstance(col, dict) or not valid_key(col.get("key")) or col["key"] in seen:
            raise ValueError("Expected unique column keys")
        key = col["key"]
        seen.add(key)
        kind = col.get("type", None if analytics else "text")
        if kind not in types or not isinstance(col.get("label"), str) or not col["label"].strip():
            raise ValueError("Missing or invalid column type or label")
        allowed = {"key", "label", "type"}
        if not analytics:
            allowed.add("sortable")
            if type(col.get("sortable", False)) is not bool:
                raise ValueError("Expected boolean sortable")
        if kind == "enum":
            allowed.add("enumValues")
            choices = col.get("enumValues")
            if (not isinstance(choices, list) or not choices or
                    not all(isinstance(c, str) and c.strip() for c in choices) or
                    len(choices) != len(set(choices))):
                raise ValueError("Expected unique enum values")
        if set(col) - allowed:
            raise ValueError("Unsupported column setting")
        result.append(dict(col))

    rows = []
    for row in _day_columns(data):
        visible = {}
        for col in result:
            key, kind = col["key"], col.get("type")
            value = _plain(row.get(key))
            if _is_missing(value):
                value = None
            elif kind != "date" and isinstance(value, datetime):
                value = str(value)
            else:
                value = _axis_value(value)
            if value is not None:
                numeric = (type(value) is int and abs(value) <= 2**53 - 1 or
                           type(value) is float and math.isfinite(value))
                if (kind == "number" and not numeric or
                        not numeric and not isinstance(value, (str, bool))):
                    raise ValueError("Expected a scalar value compatible with the column")
                if kind == "enum" and value not in col["enumValues"]:
                    raise ValueError("Unknown enum value")
                if kind == "date" and (not isinstance(value, str) or date.fromisoformat(value).isoformat() != value):
                    raise ValueError("Expected YYYY-MM-DD")
            visible[key] = value
        rows.append(visible)
    options = {} if analytics else dict(searchable=True, exportable=exportable, pageSize=page_size or 20)
    _node("dataExplorer", mode=mode, data=rows, columns=result, **options)


def header(text: str) -> None:
    _node("header", text=text)


def subheader(text: str) -> None:
    _node("subheader", text=text)


def caption(text: str) -> None:
    _node("caption", text=text)


def code(code: str, language: str = "python") -> None:
    _node("code", code=code, language=language)


def divider(label: Optional[str] = None, orientation: str = "horizontal") -> None:
    _node("divider", label=label, orientation=orientation)


def toggle(label: str, value: bool = False, key: Optional[str] = None) -> bool:
    k = key or f"toggle_{len(_current_nodes)}"
    current = session_state.get(f"_toggle_{k}", value)
    _node("toggle", label=label, value=current, key=k)
    return current


def panel(title_text: str, body: str = "", variant: str = "info") -> None:
    _node("panel", title=title_text, body=body, variant=variant)


def emptystate(
    title: str = "Aucune donnée",
    description: Optional[str] = None,
    action_label: Optional[str] = None,
) -> None:
    _node("emptystate", title=title, description=description, action_label=action_label)


def input(
    label: Optional[str] = None,
    value: str = "",
    placeholder: str = "",
    type: str = "text",
    key: Optional[str] = None,
    disabled: bool = False,
) -> str:
    k = key or f"input_{len(_current_nodes)}"
    current = str(session_state.get(f"_input_{k}", value))
    _node("input", label=label, value=current, placeholder=placeholder, type=type, key=k, disabled=disabled)
    return current


def textarea(
    label: Optional[str] = None,
    value: str = "",
    placeholder: str = "",
    rows: int = 4,
    key: Optional[str] = None,
    disabled: bool = False,
) -> str:
    k = key or f"textarea_{len(_current_nodes)}"
    current = str(session_state.get(f"_textarea_{k}", value))
    _node("textarea", label=label, value=current, placeholder=placeholder, rows=rows, key=k, disabled=disabled)
    return current


def checkbox(
    label: Optional[str] = None,
    value: bool = False,
    key: Optional[str] = None,
    disabled: bool = False,
) -> bool:
    k = key or f"checkbox_{len(_current_nodes)}"
    current = bool(session_state.get(f"_checkbox_{k}", value))
    _node("checkbox", label=label, value=current, key=k, disabled=disabled)
    return current


def radiogroup(
    label: Optional[str] = None,
    options: Optional[list[Any]] = None,
    value: Optional[str] = None,
    key: Optional[str] = None,
    layout: str = "vertical",
    disabled: bool = False,
) -> Optional[str]:
    k = key or f"radiogroup_{len(_current_nodes)}"
    opts = options or []
    current = session_state.get(f"_radiogroup_{k}", value)
    _node("radiogroup", label=label, options=opts, value=current, key=k, layout=layout, disabled=disabled)
    return current


def slider(
    label: Optional[str] = None,
    value: Optional[float] = None,
    min: float = 0,
    max: float = 100,
    step: float = 1,
    key: Optional[str] = None,
    disabled: bool = False,
) -> float:
    k = key or f"slider_{len(_current_nodes)}"
    v = value if value is not None else min
    current = float(session_state.get(f"_slider_{k}", v))
    _node("slider", label=label, value=current, min=min, max=max, step=step, key=k, disabled=disabled)
    return current


def dateinput(
    label: Optional[str] = None,
    value: Optional[str] = None,
    min: Optional[str] = None,
    max: Optional[str] = None,
    key: Optional[str] = None,
    disabled: bool = False,
) -> Optional[str]:
    k = key or f"dateinput_{len(_current_nodes)}"
    current = session_state.get(f"_dateinput_{k}", value)
    _node("dateinput", label=label, value=current, min=min, max=max, key=k, disabled=disabled)
    return current


def colorpicker(
    label: Optional[str] = None,
    value: str = "#000000",
    key: Optional[str] = None,
    disabled: bool = False,
) -> str:
    k = key or f"colorpicker_{len(_current_nodes)}"
    current = str(session_state.get(f"_colorpicker_{k}", value))
    _node("colorpicker", label=label, value=current, key=k, disabled=disabled)
    return current


def chip(
    label: str = "",
    variant: str = "default",
    on_delete: bool = False,
    disabled: bool = False,
) -> None:
    _node("chip", label=label, variant=variant, on_delete=on_delete, disabled=disabled)


def breadcrumb(
    items: Optional[list[dict[str, Any]]] = None,
    separator: str = "›",
) -> None:
    _node("breadcrumb", items=items or [], separator=separator)


def stepper(
    steps: Optional[list[dict[str, Any]]] = None,
    current_step: int = 0,
) -> None:
    _node("stepper", steps=steps or [], current_step=current_step)


# --- Assemblage skeleton (chargement par type de page) ---
def skeleton_dashboard(metrics: int = 3, rows: int = 5) -> None:
    """Assemblage skeleton type dashboard : header, métriques, zone contenu, tableau."""
    _node("skeleton_dashboard", metrics=metrics, rows=rows)


def skeleton_list(rows: int = 8, columns: int = 4) -> None:
    """Assemblage skeleton type liste : header, barre recherche, tableau N colonnes × M lignes."""
    _node("skeleton_list", rows=rows, columns=columns)


def skeleton_article() -> None:
    """Assemblage skeleton type article : titre large + paragraphes en largeur variable (Wiki, Analyse de documents)."""
    _node("skeleton_article")


def skeleton_form(fields: int = 5) -> None:
    """Assemblage skeleton type formulaire : N blocs label + input empilés + bouton en bas."""
    _node("skeleton_form", fields=fields)


def skeleton_detail() -> None:
    """Assemblage skeleton type détail : header + sidebar métadonnées + grande zone contenu."""
    _node("skeleton_detail")


def skeleton_chart(type: str = "bar") -> None:
    """Assemblage skeleton type graphique : rectangle proportionné avec axe Y simulé."""
    _node("skeleton_chart", type=type)


def set_page_config(
    page_title: str = "BPM App",
    layout: str = "centered",
    *,
    locale: Optional[str] = None,
    **kwargs: Any,
) -> None:
    """Titre et langue de la page. layout est enregistré, sans effet sur le rendu.

    locale: "fr" (défaut) ou "en", pour les textes, les nombres et les dates du runtime.
    bpm.set_page_config(page_title="Sales review", locale="en")
    """
    if locale is not None:
        if locale not in ("fr", "en"):
            raise ValueError(f'Expected locale "fr" or "en", got {locale!r}')
        kwargs["locale"] = locale
    _node("page_config", page_title=page_title, layout=layout, **kwargs)


def ai_block(content: str) -> None:
    """Affiche un bloc de réponse IA (rendu HTML dédié dans bpm run)."""
    _node("ai_response", content=content)


# --- Registry @ : stockage par nom ---
_REGISTRY: dict[str, Any] = {}


def register(name: str, value: Any) -> None:
    """Enregistre une valeur sous un nom (@)."""
    _REGISTRY[name] = value


def get_registered(name: str) -> Any:
    """Retourne la valeur enregistrée sous ce nom."""
    return _REGISTRY.get(name)


# --- Refs réactives $ ---
_REFS: dict[str, Any] = {}
_REF_SUBSCRIBERS: dict[str, list[Callable[[Any], None]]] = {}


class Ref:
    """Réf réactive : get/set/subscribe."""

    def __init__(self, name: str, initial: Any = None):
        self._name = name
        if name not in _REFS:
            _REFS[name] = initial
        if name not in _REF_SUBSCRIBERS:
            _REF_SUBSCRIBERS[name] = []

    def get(self) -> Any:
        return _REFS.get(self._name)

    def set(self, value: Any) -> None:
        _REFS[self._name] = value
        for cb in _REF_SUBSCRIBERS.get(self._name, []):
            cb(value)

    def subscribe(self, callback: Callable[[Any], None]) -> Callable[[], None]:
        _REF_SUBSCRIBERS.setdefault(self._name, []).append(callback)

        def unsubscribe():
            _REF_SUBSCRIBERS[self._name].remove(callback)

        return unsubscribe


def ref(name: str, initial: Any = None) -> Ref:
    """Crée ou récupère une ref réactive ($)."""
    return Ref(name, initial)


# --- Décorateurs @ ---
F = TypeVar("F", bound=Callable[..., Any])


def page(page_id: str) -> Callable[[F], F]:
    """Décorateur : enregistre une fonction comme page (@bpm.page('id'))."""

    def decorator(fn: F) -> F:
        register(f"page:{page_id}", fn)
        return fn

    return decorator


def sidebar(fn: F) -> F:
    """Décorateur : enregistre le contenu de la sidebar (@bpm.sidebar)."""
    register("sidebar", fn)
    return fn


def cache_data(fn: F) -> F:
    """Décorateur : cache le résultat de la fonction (@bpm.cache_data). Stub : pas de cache pour l'instant."""
    return fn


from .studio import studio_screen, studio_check, studio_export, studio_catalogue

__all__ = [
    "studio_screen",
    "studio_check",
    "studio_export",
    "studio_catalogue",
    "set_page_config",
    "ai_block",
    "register",
    "get_registered",
    "ref",
    "Ref",
    "page",
    "sidebar",
    "cache_data",
    "session_state",
    "get_current_nodes",
    "reset_current_nodes",
    "rerun",
    "rerun_requested",
    "title",
    "write",
    "markdown",
    "button",
    "metric",
    "metric_row",
    "metricRow",
    "line_chart",
    "table",
    "data_explorer",
    "header",
    "subheader",
    "caption",
    "code",
    "divider",
    "toggle",
    "panel",
    "emptystate",
    "input",
    "textarea",
    "checkbox",
    "radiogroup",
    "slider",
    "dateinput",
    "colorpicker",
    "chip",
    "breadcrumb",
    "stepper",
    "skeleton_dashboard",
    "skeleton_list",
    "skeleton_article",
    "skeleton_form",
    "skeleton_detail",
    "skeleton_chart",
]
