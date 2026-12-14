import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { bpm, BpmI18nProvider } from "@blueprint-modular/core/portable";

function Bench() {
  const [en, lang] = useState(false),
    [dark, night] = useState(false),
    [qty, amount] = useState(3),
    [query, filter] = useState(""),
    [view, choose] = useState("all"),
    [tags, change] = useState(["Été", "Paris"]),
    [saved, save] = useState(false),
    [notice, show] = useState(true),
    [decision, pick] = useState(""),
    [checked, mark] = useState([]),
    [color, colour] = useState("#153758"),
    [created, create] = useState("");
  React.useEffect(() => {
    document.documentElement.lang = en ? "en" : "fr";
  }, [en]);
  const t = (fr, uk) => (en ? uk : fr);
  const tabs = ["all", "input", "feedback"],
    labels = [t("Tout", "All"), t("Saisie", "Input"), t("Suivi", "Status")];
  const names = {
    local: t("Appareil", "Device"),
    remote: t("Serveur", "Server"),
    both: t("Les deux", "Both"),
  };
  const blocks = [
    [
      "reviewCard",
      "input",
      t("Révision", "Recall"),
      bpm.reviewCard({
        question: t(
          "Quelle est la capitale du Japon ?",
          "What is the capital of Japan?",
        ),
        answer: "Tokyo",
      }),
    ],
    [
      "swatchPicker",
      "input",
      t("Nuancier", "Swatches"),
      bpm.swatchPicker({
        label: t("Encre", "Ink"),
        value: color,
        onChange: colour,
        options: [
          { label: t("Nuit", "Night"), hex: "#153758" },
          { label: t("Mousse", "Moss"), hex: "#32663d" },
        ],
      }),
    ],
    [
      "checklist",
      "feedback",
      t("Préparatifs", "Checklist"),
      bpm.checklist({
        label: t("Voyage", "Travel"),
        items: [
          { id: "a", label: t("Billet", "Ticket") },
          { id: "b", label: t("Passeport", "Passport") },
        ],
        checked,
        onChange: mark,
      }),
    ],
    [
      "worldClock",
      "feedback",
      t("Heure mondiale", "World time"),
      bpm.worldClock({
        instant: Date.UTC(2026, 11, 14, 9, 30),
        cities: [
          { name: "Paris", zone: "Europe/Paris" },
          { name: "Tokyo", zone: "Asia/Tokyo" },
        ],
      }),
    ],
    [
      "quantityStepper",
      "input",
      t("Quantité", "Quantity"),
      bpm.quantityStepper({
        label: t("Exemplaires", "Copies"),
        value: qty,
        onChange: amount,
        min: 1,
        max: 8,
      }),
    ],
    [
      "creationMenu",
      "input",
      t("Création", "Creation"),
      <>
        {bpm.creationMenu({
          label: t("Créer", "Create"),
          actions: [
            { id: "draw", label: t("À la main", "By hand") },
            { id: "assist", label: t("Avec assistance", "With assistance") },
          ],
          onChoose: create,
        })}
        <output>
          {created === "draw"
            ? t("À la main", "By hand")
            : created
              ? t("Avec assistance", "With assistance")
              : ""}
        </output>
      </>,
    ],
    [
      "fontSpecimen",
      "input",
      t("Épreuve", "Specimen"),
      bpm.fontSpecimen({
        sample: t("L’heure bleue", "The blue hour"),
        numbers: "08:42 · 135,90 €",
      }),
    ],
    [
      "tagEditor",
      "input",
      t("Étiquettes", "Tags"),
      bpm.tagEditor({
        label: t("Nouveau mot", "New tag"),
        value: tags,
        onChange: change,
      }),
    ],
    [
      "syncStatus",
      "feedback",
      t("Synchronisation simulée", "Simulated sync"),
      bpm.syncStatus({
        state: saved ? "synced" : "failed",
        onRetry: () => save(true),
      }),
    ],
    [
      "conflictResolver",
      "feedback",
      t("Conflit de versions", "Version conflict"),
      decision ? (
        <output>
          {names[decision]}{" "}
          <button type="button" onClick={() => pick("")}>
            {t("Revoir", "Review")}
          </button>
        </output>
      ) : (
        bpm.conflictResolver({
          revision: "v1",
          local: "08:32",
          remote: "08:37",
          onResolve: pick,
        })
      ),
    ],
    [
      "copyField",
      "input",
      t("Copie", "Copy"),
      bpm.copyField({
        label: t("Référence", "Reference"),
        value: "BM-041",
        copy: (text) =>
          location.search === "?check=1"
            ? Promise.reject(new Error("denied"))
            : navigator.clipboard.writeText(text),
      }),
    ],
    [
      "passwordField",
      "input",
      t("Champ masqué", "Hidden input"),
      bpm.passwordField({
        name: "sample",
        newPassword: true,
        label: t("Essai · données fictives", "Test · dummy data"),
      }),
    ],
    [
      "undoNotice",
      "feedback",
      t("Annulation", "Undo"),
      notice ? (
        bpm.undoNotice({
          message: t("Fiche archivée", "Item archived"),
          onUndo: () => show(false),
          onDismiss: () => show(null),
        })
      ) : (
        <button type="button" onClick={() => show(true)}>
          {notice === false
            ? t("Archiver à nouveau", "Archive again")
            : t("Rejouer", "Replay")}
        </button>
      ),
    ],
    [
      "errorSummary",
      "feedback",
      t("Correction guidée", "Guided correction"),
      bpm.errorSummary({
        issues: [
          { id: "name", message: t("Corriger la recherche", "Edit search") },
        ],
        onFocusField: () =>
          document.querySelector('input[type="search"]')?.focus(),
      }),
    ],
  ];
  const norm = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const hits = blocks.filter(
    ([k, v, title]) =>
      (view === "all" || view === v) &&
      norm(k + " " + title).includes(norm(query.trim())),
  );
  return (
    <BpmI18nProvider locale={en ? "en" : "fr"}>
      <main data-bpm-product="modular" data-theme={dark ? "dark" : "light"}>
        <header>
          <b>
            <i />
            .modular
          </b>
          <div>
            <button id="theme" type="button" onClick={() => night(!dark)}>
              {dark ? t("Clair", "Light") : t("Sombre", "Dark")}
            </button>
            <button type="button" id="lang" onClick={() => lang(!en)}>
              {en ? "FR" : "EN"}
            </button>
          </div>
        </header>
        <article>
          <small>CORE 0.4.3</small>
          <h1>{t("Épreuve de composants", "Component proofs")}</h1>
          <p>
            {t(
              "Quatorze exemples et deux filtres à essayer. Les données de cette page sont fictives et disparaissent à la fermeture.",
              "Try fourteen examples and two filters. Sample data is discarded when you close the page.",
            )}
          </p>
          <div className="filters">
            {bpm.searchField({
              label: t("Rechercher un exemple", "Find an example"),
              value: query,
              onChange: filter,
              results: hits.length,
            })}
            {bpm.segmentedControl({
              label: t("Afficher", "Show"),
              options: labels,
              value: labels[tabs.indexOf(view)],
              onChange: (x) => choose(tabs[labels.indexOf(x)]),
            })}
          </div>
          <div className="samples">
            {hits.map(([k, v, title, body]) => (
              <section key={k} data-proof={k}>
                <small>bpm.{k}</small>
                <h2>{title}</h2>
                {body}
              </section>
            ))}
          </div>
          {!hits.length && (
            <p role="status">
              {t(
                "Aucun exemple. Effacez le filtre.",
                "No matches. Clear the filter.",
              )}
            </p>
          )}
        </article>
      </main>
    </BpmI18nProvider>
  );
}
createRoot(document.getElementById("app")).render(<Bench />);
