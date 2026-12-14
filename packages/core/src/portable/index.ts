/** The same components as the root namespace, without the other optional renderers. */
import { wrap } from "../wrap";
export { BpmI18nProvider } from "../../../../components/bpm/i18n";
import { SearchField } from "../../../../components/bpm/SearchField";
export type { SearchFieldProps } from "../../../../components/bpm/SearchField";
import { SegmentedControl } from "../../../../components/bpm/SegmentedControl";
export type { SegmentedControlProps } from "../../../../components/bpm/SegmentedControl";
import { TagEditor } from "../../../../components/bpm/TagEditor";
export type { TagEditorProps } from "../../../../components/bpm/TagEditor";
import { QuantityStepper } from "../../../../components/bpm/QuantityStepper";
export type { QuantityStepperProps } from "../../../../components/bpm/QuantityStepper";
import { CopyField } from "../../../../components/bpm/CopyField";
export type { CopyFieldProps } from "../../../../components/bpm/CopyField";
import { PasswordField } from "../../../../components/bpm/PasswordField";
export type { PasswordFieldProps } from "../../../../components/bpm/PasswordField";
import { ErrorSummary } from "../../../../components/bpm/ErrorSummary";
export type { ErrorSummaryProps } from "../../../../components/bpm/ErrorSummary";
import { UndoNotice } from "../../../../components/bpm/UndoNotice";
export type { UndoNoticeProps } from "../../../../components/bpm/UndoNotice";
import { SyncStatus } from "../../../../components/bpm/SyncStatus";
export type { SyncStatusProps } from "../../../../components/bpm/SyncStatus";
import { ConflictResolver } from "../../../../components/bpm/ConflictResolver";
export type { ConflictResolverProps } from "../../../../components/bpm/ConflictResolver";
import { CreationMenu } from "../../../../components/bpm/CreationMenu";
export type { CreationMenuProps } from "../../../../components/bpm/CreationMenu";
import { FontSpecimen } from "../../../../components/bpm/FontSpecimen";
export type { FontSpecimenProps } from "../../../../components/bpm/FontSpecimen";

import { ReviewCard } from "../../../../components/bpm/ReviewCard";
export type { ReviewCardProps } from "../../../../components/bpm/ReviewCard";
import { SwatchPicker } from "../../../../components/bpm/SwatchPicker";
export type { SwatchPickerProps } from "../../../../components/bpm/SwatchPicker";
import { Checklist } from "../../../../components/bpm/Checklist";
export type { ChecklistProps } from "../../../../components/bpm/Checklist";
import { WorldClock } from "../../../../components/bpm/WorldClock";
export type { WorldClockProps } from "../../../../components/bpm/WorldClock";
export const bpm = {
  worldClock: wrap(WorldClock),
  checklist: wrap(Checklist),
  swatchPicker: wrap(SwatchPicker),
  reviewCard: wrap(ReviewCard),
  searchField: wrap(SearchField),
  segmentedControl: wrap(SegmentedControl),
  tagEditor: wrap(TagEditor),
  quantityStepper: wrap(QuantityStepper),
  copyField: wrap(CopyField),
  passwordField: wrap(PasswordField),
  errorSummary: wrap(ErrorSummary),
  undoNotice: wrap(UndoNotice),
  syncStatus: wrap(SyncStatus),
  conflictResolver: wrap(ConflictResolver),
  creationMenu: wrap(CreationMenu),
  fontSpecimen: wrap(FontSpecimen),
};
