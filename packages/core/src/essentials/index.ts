/** Studio subset. Always instantiate the original React components. */
import { wrap } from "../wrap";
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

export const bpm = {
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
