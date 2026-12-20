/** Studio subset. Always instantiate the original React components. */
import { wrap } from "../wrap";
import { SignaturePad } from "../../../../components/bpm/SignaturePad";
import { OfflineIndicator } from "../../../../components/bpm/OfflineIndicator";
import { TopNav } from "../../../../components/bpm/TopNav";
import { ContextMenu } from "../../../../components/bpm/ContextMenu";
import { CommentThread } from "../../../../components/bpm/CommentThread";
import { PromptInput } from "../../../../components/bpm/PromptInput";
import { AlarmPanel } from "../../../../components/bpm/AlarmPanel";
import { ModelSelector } from "../../../../components/bpm/ModelSelector";
import { PrintLayout } from "../../../../components/bpm/PrintLayout";
import { ReportPage } from "../../../../components/bpm/ReportPage";
import { AircraftMarker } from "../../../../components/bpm/AircraftMarker";
import { FlightInstruments } from "../../../../components/bpm/FlightInstruments";
import { Audio } from "../../../../components/bpm/Audio";
import { Video } from "../../../../components/bpm/Video";
import { FlightProfile } from "../../../../components/bpm/FlightProfile";
import { Image } from "../../../../components/bpm/Image";
import { FileUploader } from "../../../../components/bpm/FileUploader";
import { RelationGraph } from "../../../../components/bpm/RelationGraph";
import { MoonPhase } from "../../../../components/bpm/MoonPhase";
import { CelestialBody } from "../../../../components/bpm/CelestialBody";
import { CelestialScene } from "../../../../components/bpm/CelestialScene";
import { GalaxyView } from "../../../../components/bpm/GalaxyView";
import { OrbitalSystem } from "../../../../components/bpm/OrbitalSystem";
import { SolarSystem } from "../../../../components/bpm/SolarSystem";
import { ExportButton } from "../../../../components/bpm/ExportButton";
import { AirportBoard } from "../../../../components/bpm/AirportBoard";
import { SeatMap } from "../../../../components/bpm/SeatMap";
import { Gantt } from "../../../../components/bpm/Gantt";
import { ApprovalFlow } from "../../../../components/bpm/ApprovalFlow";
import { DecisionTree } from "../../../../components/bpm/DecisionTree";
import { WizardForm } from "../../../../components/bpm/WizardForm";
import { DataExplorer } from "../../../../components/bpm/DataExplorer";
import { PivotTable } from "../../../../components/bpm/PivotTable";
import { Empty } from "../../../../components/bpm/Empty";
import { SplitView } from "../../../../components/bpm/SplitView";
import { StateMachine } from "../../../../components/bpm/StateMachine";
import { FlowDiagram } from "../../../../components/bpm/FlowDiagram";
import { DrillDown } from "../../../../components/bpm/DrillDown";
import { OrgChart } from "../../../../components/bpm/OrgChart";
import { JsonEditor } from "../../../../components/bpm/JsonEditor";
import { CodeEditor } from "../../../../components/bpm/CodeEditor";
import { MasterDetail } from "../../../../components/bpm/MasterDetail";
import { MachineStatus } from "../../../../components/bpm/MachineStatus";
import { SensorGrid } from "../../../../components/bpm/SensorGrid";
import { MapLegend } from "../../../../components/bpm/MapLegend";
import { Treemap } from "../../../../components/bpm/Treemap";
import { FilterPanel } from "../../../../components/bpm/FilterPanel";
import { Markdown } from "../../../../components/bpm/Markdown";
export { BpmI18nProvider } from "../../../../components/bpm/i18n";
import { Accordion } from "../../../../components/bpm/Accordion";
import { Tabs } from "../../../../components/bpm/Tabs";
import { Expander } from "../../../../components/bpm/Expander";
import { Input } from "../../../../components/bpm/Input";
import { NumberInput } from "../../../../components/bpm/NumberInput";
import { Textarea } from "../../../../components/bpm/Textarea";
import { Checkbox } from "../../../../components/bpm/Checkbox";
import { Toggle } from "../../../../components/bpm/Toggle";
import { Selectbox } from "../../../../components/bpm/Selectbox";
import { Slider } from "../../../../components/bpm/Slider";
import { Rating } from "../../../../components/bpm/Rating";
import { DateInput } from "../../../../components/bpm/DateInput";
import { TimeInput } from "../../../../components/bpm/TimeInput";
import { DateRangePicker } from "../../../../components/bpm/DateRangePicker";
import { ColorPicker } from "../../../../components/bpm/ColorPicker";
import { RadioGroup } from "../../../../components/bpm/RadioGroup";
import { Progress } from "../../../../components/bpm/Progress";
import { ProgressRing } from "../../../../components/bpm/ProgressRing";
import { Sparkline } from "../../../../components/bpm/Sparkline";
import { LiveGauge } from "../../../../components/bpm/LiveGauge";
import { LabelValue } from "../../../../components/bpm/LabelValue";
import { Table } from "../../../../components/bpm/Table";
import { ActivityFeed } from "../../../../components/bpm/ActivityFeed";
import { GroupedList } from "../../../../components/bpm/GroupedList";
import { StatusTracker } from "../../../../components/bpm/StatusTracker";
import { Timeline } from "../../../../components/bpm/Timeline";
import { Changelog } from "../../../../components/bpm/Changelog";
import { Stepper } from "../../../../components/bpm/Stepper";
import { Message } from "../../../../components/bpm/Message";
import { StatusBox } from "../../../../components/bpm/StatusBox";
import { EmptyState } from "../../../../components/bpm/EmptyState";
import { CodeBlock } from "../../../../components/bpm/CodeBlock";
import { Card } from "../../../../components/bpm/Card";
import { Panel } from "../../../../components/bpm/Panel";
import { Chip } from "../../../../components/bpm/Chip";
import { Avatar } from "../../../../components/bpm/Avatar";
import { Comparison } from "../../../../components/bpm/Comparison";
import { AnomalyAlert } from "../../../../components/bpm/AnomalyAlert";
import { Waterfall } from "../../../../components/bpm/Waterfall";
import { AreaChart } from "../../../../components/bpm/AreaChart";
import { ScatterChart } from "../../../../components/bpm/ScatterChart";
import { FunnelChart } from "../../../../components/bpm/FunnelChart";
import { Heatmap } from "../../../../components/bpm/Heatmap";
import { RadarChart } from "../../../../components/bpm/RadarChart";
import { QRCode } from "../../../../components/bpm/QRCode";
import { Barcode } from "../../../../components/bpm/Barcode";
import { Divider } from "../../../../components/bpm/Divider";
import { Caption } from "../../../../components/bpm/Caption";
import { Transition } from "../../../../components/bpm/Transition";
import { NfcBadge } from "../../../../components/bpm/NfcBadge";
import { FreeZone } from "../../../../components/bpm/FreeZone";
import { StreamingText } from "../../../../components/bpm/StreamingText";
import { Theme } from "../../../../components/bpm/Theme";
import { FAB } from "../../../../components/bpm/FAB";
import Toast from "../../../../components/bpm/Toast";
import { AddressInput } from "../../../../components/bpm/AddressInput";
import { NotificationCenter } from "../../../../components/bpm/NotificationCenter";
import { FilePreview } from "../../../../components/bpm/FilePreview";
import { CommandPalette } from "../../../../components/bpm/CommandPalette";
import { PredictiveChart } from "../../../../components/bpm/PredictiveChart";
import { InvoiceTemplate } from "../../../../components/bpm/InvoiceTemplate";
import { Page } from "../../../../components/bpm/Page";
import { PageLayout } from "../../../../components/bpm/PageLayout";
import { Tour } from "../../../../components/bpm/Tour";
import { PlotlyChart } from "../../../../components/bpm/PlotlyChart";
import { AltairChart } from "../../../../components/bpm/AltairChart";
import { Scheduler } from "../../../../components/bpm/Scheduler";
import { SkyMap } from "../../../../components/bpm/SkyMap";
import { Html } from "../../../../components/bpm/Html";
import { RichTextEditor } from "../../../../components/bpm/RichTextEditor";
import { EmailComposer } from "../../../../components/bpm/EmailComposer";
import { LiveChart } from "../../../../components/bpm/LiveChart";
import { FlightMap } from "../../../../components/bpm/FlightMap";
import { MapLayerControl } from "../../../../components/bpm/MapLayerControl";
import { ChatInterface } from "../../../../components/bpm/ChatInterface";
import { AIQueryBar } from "../../../../components/bpm/AIQueryBar";
import { AssistantPanel } from "../../../../components/bpm/AssistantPanel";
import { MapView } from "../../../../components/bpm/MapView";
import { CartographicMap } from "../../../../components/bpm/CartographicMap";
import { Geofence } from "../../../../components/bpm/Geofence";
import { LocationField } from "../../../../components/bpm/LocationField";
import { RoutePlanner } from "../../../../components/bpm/RoutePlanner";
import { Map } from "../../../../components/bpm/Map";
import { PdfViewer } from "../../../../components/bpm/PdfViewer";
import { PLCConnector } from "../../../../components/bpm/PLCConnector";
import { Gps } from "../../../../components/bpm/Gps";
import { CrudPage } from "../../../../components/bpm/CrudPage";
import { Chat } from "../bpm";

import { Title, Title1, Title2, Title3, Title4 } from "../../../../components/bpm/Title";
import { Text } from "../../../../components/bpm/Text";
import { JsonViewer } from "../../../../components/bpm/JsonViewer";
import { HighlightBox } from "../../../../components/bpm/HighlightBox";
import { Spinner } from "../../../../components/bpm/Spinner";
import { SpinnerDot } from "../../../../components/bpm/SpinnerDot";
import { LoadingBar } from "../../../../components/bpm/LoadingBar";
import { Skeleton } from "../../../../components/bpm/Skeleton";
import { Tooltip } from "../../../../components/bpm/Tooltip";
import { Popover } from "../../../../components/bpm/Popover";
import { Autocomplete } from "../../../../components/bpm/Autocomplete";
import { Breadcrumb } from "../../../../components/bpm/Breadcrumb";
import { Breadcrumbs } from "../../../../components/bpm/Breadcrumbs";
import { Pagination } from "../../../../components/bpm/Pagination";
import { InlineEdit } from "../../../../components/bpm/InlineEdit";
import { SuggestionCard } from "../../../../components/bpm/SuggestionCard";
import { DiffViewer } from "../../../../components/bpm/DiffViewer";

import { Button } from "../../../../components/bpm/Button";
import { Container } from "../../../../components/bpm/Container";
import { Column } from "../../../../components/bpm/Column";
import { Grid } from "../../../../components/bpm/Grid";
import { ScrollContainer } from "../../../../components/bpm/ScrollContainer";
import { Treeview } from "../../../../components/bpm/Treeview";
import { Drawer } from "../../../../components/bpm/Drawer";
import { Modal } from "../../../../components/bpm/Modal";
import { ConfirmModal } from "../../../../components/bpm/ConfirmModal";
import { Title as StudioTitle } from "../StudioTitle";

export const bpm = {
  chat: wrap(Chat),
  audio: wrap(Audio),
  video: wrap(Video),
  signaturePad: wrap(SignaturePad),
  offlineIndicator: wrap(OfflineIndicator),
  topNav: wrap(TopNav),
  contextMenu: wrap(ContextMenu),
  commentThread: wrap(CommentThread),
  promptInput: wrap(PromptInput),
  alarmPanel: wrap(AlarmPanel),
  modelSelector: wrap(ModelSelector),
  printLayout: wrap(PrintLayout),
  reportPage: wrap(ReportPage),
  aircraftMarker: wrap(AircraftMarker),
  flightInstruments: wrap(FlightInstruments),
  flightProfile: wrap(FlightProfile),
  image: wrap(Image),
  fileUploader: wrap(FileUploader),
  decisionTree: wrap(DecisionTree),
  relationGraph: wrap(RelationGraph),
  moonPhase: wrap(MoonPhase),
  celestialBody: wrap(CelestialBody),
  celestialScene: wrap(CelestialScene),
  galaxyView: wrap(GalaxyView),
  orbitalSystem: wrap(OrbitalSystem),
  solarSystem: wrap(SolarSystem),
  exportButton: wrap(ExportButton),
  airportBoard: wrap(AirportBoard),
  seatMap: wrap(SeatMap),
  gantt: wrap(Gantt),
  approvalFlow: wrap(ApprovalFlow),
  wizardForm: wrap(WizardForm),
  dataExplorer: wrap(DataExplorer),
  pivotTable: wrap(PivotTable),
  empty: wrap(Empty),
  splitView: wrap(SplitView),
  stateMachine: wrap(StateMachine),
  flowDiagram: wrap(FlowDiagram),
  drillDown: wrap(DrillDown),
  orgChart: wrap(OrgChart),
  jsonEditor: wrap(JsonEditor),
  codeEditor: wrap(CodeEditor),
  masterDetail: wrap(MasterDetail),
  machineStatus: wrap(MachineStatus),
  sensorGrid: wrap(SensorGrid),
  mapLegend: wrap(MapLegend),
  treemap: wrap(Treemap),
  filterPanel: wrap(FilterPanel),
  markdown: wrap(Markdown),
  transition: wrap(Transition),
  nfcBadge: wrap(NfcBadge),
  free: wrap(FreeZone),
  streamingText: wrap(StreamingText),
  theme: wrap(Theme),
  fab: wrap(FAB),
  toast: wrap(Toast),
  addressInput: wrap(AddressInput),
  notificationCenter: wrap(NotificationCenter),
  filePreview: wrap(FilePreview),
  commandPalette: wrap(CommandPalette),
  predictiveChart: wrap(PredictiveChart),
  invoiceTemplate: wrap(InvoiceTemplate),
  page: wrap(Page),
  pageLayout: wrap(PageLayout),
  tour: wrap(Tour),
  plotlyChart: wrap(PlotlyChart),
  altairChart: wrap(AltairChart),
  scheduler: wrap(Scheduler),
  skyMap: wrap(SkyMap),
  html: wrap(Html),
  richTextEditor: wrap(RichTextEditor),
  emailComposer: wrap(EmailComposer),
  liveChart: wrap(LiveChart),
  flightMap: wrap(FlightMap),
  mapLayerControl: wrap(MapLayerControl),
  chatInterface: wrap(ChatInterface),
  aiQueryBar: wrap(AIQueryBar),
  assistantPanel: wrap(AssistantPanel),
  mapView: wrap(MapView),
  cartographicMap: wrap(CartographicMap),
  geofence: wrap(Geofence),
  locationField: wrap(LocationField),
  routePlanner: wrap(RoutePlanner),
  map: wrap(Map),
  pdfViewer: wrap(PdfViewer),
  plcConnector: wrap(PLCConnector),
  gps: wrap(Gps),
  crud: wrap(CrudPage),
  title: wrap(StudioTitle),
  button: wrap(Button),
  container: wrap(Container),
  column: wrap(Column),
  grid: wrap(Grid),
  scrollContainer: wrap(ScrollContainer),
  treeview: wrap(Treeview),
  drawer: wrap(Drawer),
  modal: wrap(Modal),
  confirmModal: wrap(ConfirmModal),
  title1: wrap(Title1),
  title2: wrap(Title2),
  title3: wrap(Title3),
  title4: wrap(Title4),
  titleBpm: wrap(Title),
  text: wrap(Text),
  jsonViewer: wrap(JsonViewer),
  highlightBox: wrap(HighlightBox),
  spinner: wrap(Spinner),
  spinnerDot: wrap(SpinnerDot),
  loadingBar: wrap(LoadingBar),
  skeleton: wrap(Skeleton),
  tooltip: wrap(Tooltip),
  popover: wrap(Popover),
  autocomplete: wrap(Autocomplete),
  breadcrumb: wrap(Breadcrumb),
  breadcrumbs: wrap(Breadcrumbs),
  pagination: wrap(Pagination),
  inlineEdit: wrap(InlineEdit),
  suggestionCard: wrap(SuggestionCard),
  diffViewer: wrap(DiffViewer),
  accordion: wrap(Accordion),
  tabs: wrap(Tabs),
  expander: wrap(Expander),
  input: wrap(Input),
  numberInput: wrap(NumberInput),
  textarea: wrap(Textarea),
  checkbox: wrap(Checkbox),
  toggle: wrap(Toggle),
  selectbox: wrap(Selectbox),
  slider: wrap(Slider),
  rating: wrap(Rating),
  dateInput: wrap(DateInput),
  timeInput: wrap(TimeInput),
  dateRangePicker: wrap(DateRangePicker),
  colorPicker: wrap(ColorPicker),
  radioGroup: wrap(RadioGroup),
  progress: wrap(Progress),
  progressRing: wrap(ProgressRing),
  sparkline: wrap(Sparkline),
  liveGauge: wrap(LiveGauge),
  labelValue: wrap(LabelValue),
  table: wrap(Table),
  activityFeed: wrap(ActivityFeed),
  groupedList: wrap(GroupedList),
  statusTracker: wrap(StatusTracker),
  timeline: wrap(Timeline),
  changelog: wrap(Changelog),
  stepper: wrap(Stepper),
  message: wrap(Message),
  statusBox: wrap(StatusBox),
  emptyState: wrap(EmptyState),
  codeBlock: wrap(CodeBlock),
  card: wrap(Card),
  panel: wrap(Panel),
  chip: wrap(Chip),
  avatar: wrap(Avatar),
  comparison: wrap(Comparison),
  anomalyAlert: wrap(AnomalyAlert),
  waterfall: wrap(Waterfall),
  areaChart: wrap(AreaChart),
  scatterChart: wrap(ScatterChart),
  funnelChart: wrap(FunnelChart),
  heatmap: wrap(Heatmap),
  radarChart: wrap(RadarChart),
  qrCode: wrap(QRCode),
  barcode: wrap(Barcode),
  divider: wrap(Divider),
  caption: wrap(Caption),
};
