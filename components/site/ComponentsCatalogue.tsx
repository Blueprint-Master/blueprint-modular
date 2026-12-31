"use client";

import React, { useState, useMemo } from "react";
import Link from "@/components/site/LocalLink";
import {
  Metric,
  Button,
  Panel,
  Table,
  Tabs,
  Title,
  Theme,
  Message,
  Spinner,
  Tooltip,
  Selectbox,
  NumberInput,
  Expander,
  CodeBlock,
  Badge,
  Progress,
  Skeleton,
  Accordion,
  Card,
  Divider,
  Grid,
  Column,
  EmptyState,
  Input,
  Textarea,
  Checkbox,
  RadioGroup,
  Slider,
  DateInput,
  ColorPicker,
  Chip,
  Breadcrumb,
  Stepper,
  Avatar,
  Text,
  Caption,
  JsonViewer,
  DateRangePicker,
  TimeInput,
  Rating,
  FileUploader,
  Container,
  Empty,
  Popover,
  StatusBox,
  Audio,
  Video,
  Html,
  LineChart,
  BarChart,
  AreaChart,
  ScatterChart,
  Barcode,
  QRCode,
  NfcBadge,
  Drawer,
  Pagination,
  LoadingBar,
  HighlightBox,
  AltairChart,
  PlotlyChart,
  PdfViewer,
  FilterPanel,
  ConfirmModal,
  Toast,
  PageLayout,
  ScrollContainer,
  LabelValue,
  SpinnerDot,
  Markdown,
  CodeEditor,
  CrudPage,
  Gps,
  JsonEditor,
  NotificationCenter,
  FilePreview,
  DataExplorer,
  ChatInterface,
  PromptInput,
  StreamingText,
  DiffViewer,
  ModelSelector,
} from "@/components/bpm";
import registry from "@/lib/generated/bpm-components.json";
import english from "@/lib/mcp/descriptions-en.json";
import { categoryLabel } from "@/lib/categories";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { fmt } from "@/lib/i18n";
import { SelectionTrial } from "./ComponentTrial";
import { PlanoTile } from "@/components/plano/PlanoTile";

/**
 * Catalogue des composants, rendu dans le shell App (/composants, sidebar +
 * cloche). Mise en page homogène avec Modules et Connecteurs via le scaffold
 * partagé (CatalogueHero + CatalogueSection). Les fiches de détail sont
 * co-localisées dans le même shell sous /composants/<slug> (zéro croisement de
 * shell). Les anciennes URL /docs/components et /components redirigent ici.
 */

type ComponentEntry = (typeof registry.components)[number];

/** Wrapper pour que l'aperçu soit visible dans la carte (min-height + centrage). */
function PreviewBox({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: 56, display: "flex", alignItems: "center", justifyContent: "center", width: "100%", padding: 8 }}>
      {children}
    </div>
  );
}

/** Previews par slug (React) — les données nom/description/catégorie viennent du registry Python. */
export const PREVIEW_BY_SLUG: Record<string, React.ReactNode> = {
  metric: <Metric value={142500} label="CA" delta={3200} />,
  table: <Table columns={[{ key: "A", label: "A" }, { key: "B", label: "B" }]} data={[{ A: "1", B: "2" }]} />,
  title: <Title level={2}>Titre</Title>,
  text: <PreviewBox><Text>Texte corps</Text></PreviewBox>,
  caption: <PreviewBox><Caption>Légende</Caption></PreviewBox>,
  badge: <Badge variant="success">OK</Badge>,
  progress: <Progress value={60} max={100} />,
  skeleton: <Skeleton variant="text" />,
  jsonviewer: <JsonViewer data={{ a: 1, b: "x" }} defaultExpandedLevel={1} />,
  panel: <Panel variant="info" title="Info">Contenu</Panel>,
  tabs: <Tabs tabs={[{ label: "Onglet 1", content: null }, { label: "Onglet 2", content: null }]} />,
  expander: <Expander title="Détails">Contenu</Expander>,
  accordion: <Accordion sections={[{ id: "s1", title: "Section 1", content: <p>Contenu</p> }]} defaultOpenIds={["s1"]} />,
  card: <Card title="Carte">Contenu</Card>,
  divider: <Divider />,
  grid: <Grid cols={2} gap="0.5rem"><div className="p-2 rounded bg-[var(--bpm-bg-secondary)]">1</div><div className="p-2 rounded bg-[var(--bpm-bg-secondary)]">2</div></Grid>,
  column: <Column columns={3}><div className="p-2 rounded bg-[var(--bpm-bg-secondary)] text-sm">1</div><div className="p-2 rounded bg-[var(--bpm-bg-secondary)] text-sm">2</div><div className="p-2 rounded bg-[var(--bpm-bg-secondary)] text-sm">3</div></Column>,
  emptystate: <EmptyState title="Aucune donnée" description="Ajoutez des éléments." />,
  container: <PreviewBox><Container><span className="text-sm">Contenu</span></Container></PreviewBox>,
  empty: <PreviewBox><Empty><span className="text-sm opacity-70">—</span></Empty></PreviewBox>,
  popover: <PreviewBox><Popover trigger={<Button size="small">Ouvrir</Button>}><span className="text-sm">Contenu</span></Popover></PreviewBox>,
  button: <Button>Action</Button>,
  theme: <Theme variant="toggle" />,
  selectbox: <Selectbox options={[{ value: "a", label: "Option A" }]} value={null} onChange={() => {}} placeholder="Choisir" />,
  numberinput: <NumberInput value={10} onChange={() => {}} label="Quantité" />,
  input: <Input value="" onChange={() => {}} label="Nom" placeholder="Saisir..." />,
  textarea: <Textarea value="" onChange={() => {}} label="Commentaire" rows={2} />,
  checkbox: <Checkbox checked={false} onChange={() => {}} label="Accepter" />,
  radiogroup: <RadioGroup options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} value="a" onChange={() => {}} />,
  slider: <Slider value={50} min={0} max={100} onChange={() => {}} />,
  dateinput: <DateInput value="" onChange={() => {}} label="Date" />,
  daterangepicker: <PreviewBox><DateRangePicker start={null} end={null} onChange={() => {}} label="Plage" /></PreviewBox>,
  timeinput: <PreviewBox><TimeInput value={null} onChange={() => {}} label="Heure" /></PreviewBox>,
  rating: <PreviewBox><Rating value={3} max={5} onChange={() => {}} /></PreviewBox>,
  fileuploader: <PreviewBox><FileUploader label="Fichier" onFiles={() => {}} /></PreviewBox>,
  colorpicker: <ColorPicker value="#00a3e0" onChange={() => {}} />,
  chip: <Chip label="Tag" variant="default" />,
  message: <Message type="info">Message</Message>,
  spinner: <Spinner size="small" text="" />,
  loadingbar: <PreviewBox><LoadingBar variant="sweep" /></PreviewBox>,
  tooltip: <Tooltip text="Aide"><span className="underline">?</span></Tooltip>,
  statusbox: <PreviewBox><StatusBox label="Statut" state="complete" /></PreviewBox>,
  breadcrumb: <Breadcrumb items={[{ label: "Accueil", href: "#" }, { label: "Doc", href: "#" }]} />,
  stepper: <Stepper steps={[{ label: "Étape 1" }, { label: "Étape 2" }]} currentStep={0} />,
  avatar: <Avatar initials="JD" size="medium" />,
  audio: <span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>bpm.audio</span>,
  video: <span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>bpm.video</span>,
  html: <PreviewBox><Html html="<strong>HTML</strong>" /></PreviewBox>,
  linechart: <LineChart data={[{ x: 1, y: 10 }, { x: 2, y: 20 }, { x: 3, y: 15 }]} width={120} height={60} />,
  barchart: <BarChart data={[{ x: "A", y: 40 }, { x: "B", y: 60 }]} width={120} height={60} />,
  areachart: <AreaChart data={[{ x: 1, y: 10 }, { x: 2, y: 20 }]} width={120} height={60} />,
  scatterchart: <ScatterChart data={[{ x: 1, y: 2 }, { x: 2, y: 3 }]} width={120} height={60} />,
  modal: <span className="text-sm text-[var(--bpm-text-secondary)]">Ouvrir une modal depuis la page doc.</span>,
  codeblock: <CodeBlock code={'print("hello")'} language="python" />,
  barcode: <Barcode value="1234567890123" height={40} />,
  qrcode: <QRCode value="https://blueprint-modular.com" size={80} />,
  nfcbadge: <NfcBadge label="Scannable" variant="primary" />,
  drawer: <PreviewBox><span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>bpm.drawer (ouvrir avec state)</span></PreviewBox>,
  pagination: <Pagination page={1} totalPages={5} onPageChange={() => {}} />,
  highlightbox: <PreviewBox><HighlightBox value={1} label="RTB" title="Exemple" momentDescription="Aujourd'hui" rtbPoints={["Cible"]} targetPoints="100%" /></PreviewBox>,
  altairchart: <PreviewBox><span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>bpm.altairchart</span></PreviewBox>,
  plotlychart: <PreviewBox><span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>bpm.plotlychart</span></PreviewBox>,
  pdfviewer: <PreviewBox><span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>bpm.pdfviewer</span></PreviewBox>,
  filterpanel: <PreviewBox><FilterPanel filters={[{ key: "s", label: "Statut", type: "select", options: [{ value: "a", label: "A" }] }]} values={{}} onChange={() => {}} onReset={() => {}} /></PreviewBox>,
  confirmmodal: <PreviewBox><span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>bpm.confirmModal</span></PreviewBox>,
  toast: <Toast id={1} message="Notification" type="info" title={null} pageName={null} pageIcon={null} onClose={() => {}} />,
  pagelayout: <PreviewBox><span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>bpm.pageLayout</span></PreviewBox>,
  scrollcontainer: <ScrollContainer maxHeight={80}><div style={{ padding: 8 }}><Text>Contenu scrollable</Text></div></ScrollContainer>,
  labelvalue: <LabelValue label="Nom" value="Valeur" />,
  spinnerdot: <SpinnerDot />,
  titlebpm: <Title level={2}>Titre</Title>,
  markdown: <Markdown text="**Gras** et *italique*" />,
  codeeditor: <PreviewBox><CodeEditor value="// code" onChange={() => {}} height={80} /></PreviewBox>,
  crud: <PreviewBox><span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>bpm.crud</span></PreviewBox>,
  gps: <PreviewBox><span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>bpm.gps</span></PreviewBox>,
  jsoneditor: <PreviewBox><JsonEditor value='{"a":1}' onChange={() => {}} height={80} /></PreviewBox>,
  notificationcenter: <PreviewBox><NotificationCenter notifications={[]} onMarkRead={() => {}} /></PreviewBox>,
  filepreview: <PreviewBox><span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>bpm.filePreview</span></PreviewBox>,
  dataexplorer: <PreviewBox><DataExplorer data={[{ a: "1", b: "2" }]} pageSize={5} /></PreviewBox>,
  chatinterface: <PreviewBox><span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>bpm.chatInterface</span></PreviewBox>,
  promptinput: <PreviewBox><PromptInput value="" onChange={() => {}} onSubmit={() => {}} placeholder="Prompt..." /></PreviewBox>,
  streamingtext: <StreamingText content="Texte en flux" isStreaming={false} />,
  diffviewer: <PreviewBox><DiffViewer original="a" modified="b" mode="unified" /></PreviewBox>,
  modelselector: <PreviewBox><ModelSelector models={[{ id: "m1", label: "Modèle 1", provider: "Provider" }]} selected="m1" onChange={() => {}} /></PreviewBox>,
};

/**
 * Aperçus qui ne montrent PAS la pièce (simple libellé, faute de rendu statique
 * possible) : la planothèque garde le plan plutôt que d'afficher un faux aperçu.
 */
const NON_LIVE_PREVIEWS = new Set([
  "audio", "video", "modal", "drawer", "altairchart", "plotlychart", "pdfviewer",
  "confirmmodal", "pagelayout", "filepreview", "chatinterface", "crud", "gps",
]);

/** Pièce vivante d'un composant, ou `undefined` s'il n'a pas d'aperçu réel. */
export function livePreviewFor(slug: string): React.ReactNode | undefined {
  if (NON_LIVE_PREVIEWS.has(slug)) return undefined;
  return PREVIEW_BY_SLUG[slug] ?? undefined;
}

function groupByCategory(components: ComponentEntry[]): { name: string; items: ComponentEntry[] }[] {
  const byCat = new Map<string, ComponentEntry[]>();
  for (const c of components) {
    const list = byCat.get(c.category) ?? [];
    list.push(c);
    byCat.set(c.category, list);
  }
  return Array.from(byCat.entries()).map(([name, items]) => ({ name, items }));
}

/** Libellés locaux du catalogue absents du dictionnaire partagé (eyebrow/méta/cta). */
const CATALOGUE_LABELS = {
  fr: {
    eyebrow: "Catalogue",
    title: "Les composants",
    count: (n: number) => `${n} composants`,
    none: "Aucun composant ne correspond à cette recherche.",
    playground: "Régler les props en direct dans le playground",
  },
  en: {
    eyebrow: "Catalog",
    title: "Components",
    count: (n: number) => `${n} components`,
    none: "No component matches this search.",
    playground: "Tune props live in the playground",
  },
} as const;

const normalizeSearch = (s:string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .toLowerCase().replace(/[-_]+/g," ");
const categories = groupByCategory(registry.components);
const searchable = new Map(registry.components.map(item=>[item.slug,normalizeSearch(
  item.name + " " + item.name.replace(/([a-z])([A-Z])/g,"$1 $2") + " " + item.description + " " + item.category + " " + categoryLabel(item.category,"en") + " " + (english as Record<string,string>)[item.slug]
)]));
export function ComponentsCatalogue() {
  const { dict, locale } = useI18n();
  const L = CATALOGUE_LABELS[locale];
  const [searchQuery, setSearchQuery] = useState("");
  const [family, chooseFamily] = useState("");
  const filteredCategories = useMemo(() => {
    const terms = normalizeSearch(searchQuery.trim()).split(/\s+/);
    return categories.filter(cat=>!family || cat.name===family).map(cat=>({
      name:cat.name, items:cat.items.filter(item=>terms.every(t=>searchable.get(item.slug)?.includes(t)))
    })).filter(cat=>cat.items.length);
  },[searchQuery,family]);

  return (
    <div className="plano-catalogue">
      <header className="plano-catalogue-head">
        <p className="plano-eyebrow">{L.eyebrow}</p>
        <h1 className="plano-catalogue-title">{L.title}</h1>
        <p className="plano-catalogue-lead">{fmt(dict.catalog.lead, { count: registry.components.length })}</p>
        <div className="plano-catalogue-tools">
          <div className="plano-search">
            <Input
              type="search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={dict.catalog.searchPlaceholder}
              aria-label={dict.catalog.searchAria}
            />
          </div>
          <Link href="/playground" className="plano-link">
            {L.playground}
          </Link>
        </div>
        <div className="btFilters">
          <select aria-label={locale==="en"?"Category":"Famille"} value={family} onChange={e=>chooseFamily(e.target.value)}>
            <option value="">{locale==="en"?"All categories":"Toutes les familles"}</option>
            {categories.map(cat=><option key={cat.name} value={cat.name}>{categoryLabel(cat.name,locale)} · {cat.items.length}</option>)}
          </select>
          {(family||searchQuery) && <button type="button" onClick={()=>{chooseFamily("");setSearchQuery("")}}>
            {locale==="en"?"Clear filters":"Effacer les filtres"}</button>}
        <p className="plano-catalogue-count" aria-live="polite">
          {L.count(filteredCategories.reduce((n, c) => n + c.items.length, 0))}
        </p>
        </div>
      </header>

      {(family || searchQuery.trim()) && (
        <SelectionTrial en={locale === "en"} names={filteredCategories.flatMap(cat => cat.items.map(item => item.name))} />
      )}
      {filteredCategories.map((cat) => (
        <section key={cat.name} className="plano-family" aria-labelledby={`fam-${slugify(cat.name)}`}>
          <h2 id={`fam-${slugify(cat.name)}`} className="plano-family-title">
            {categoryLabel(cat.name, locale)}
            <span className="plano-family-count">{cat.items.length}</span>
          </h2>
          <ul className="plano-grid">
            {cat.items.map((item) => (
              <PlanoTile
                key={item.slug}
                slug={item.slug}
                name={item.name}
                category={cat.name}
                preview={livePreviewFor(item.slug)}
              />
            ))}
          </ul>
        </section>
      ))}
      {filteredCategories.length === 0 ? <p className="plano-empty">{L.none}</p> : null}
    </div>
  );
}

function slugify(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default ComponentsCatalogue;
