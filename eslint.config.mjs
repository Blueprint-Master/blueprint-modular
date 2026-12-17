import next from 'eslint-config-next/core-web-vitals'

export default [
  ...next,
  // Legacy React Compiler findings outside the integration remain visible as warnings.
  // Keep the full Next.js preset for new files and the files changed in this release.
  {
    files: [
      'components/wiki/WikiEditorToolbar.tsx',
    ],
    rules: { 'react-hooks/immutability': 'warn' },
  },
  {
    files: [
      'components/bpm/Scheduler.tsx',
    ],
    rules: { 'react-hooks/preserve-manual-memoization': 'warn' },
  },
  {
    files: [
      'app/(app)/composants/notificationcenter/Fiche.tsx',
      'app/(app)/modules/asset-manager/[[]domainId[]]/tickets/page.tsx',
      'app/(app)/modules/referentiels/simulateur-content.tsx',
      'components/bpm/LiveChart.tsx',
    ],
    rules: { 'react-hooks/purity': 'warn' },
  },
  {
    files: [
      'app/(app)/modules/asset-manager/[[]domainId[]]/cmdb-graph/page.tsx',
      'app/(app)/modules/catalogue-produits/simulateur-content.tsx',
      'app/(app)/modules/devis-facturation/simulateur-content.tsx',
      'components/NotificationBell.tsx',
      'components/bpm/DateInput.tsx',
      'components/bpm/DateRangePicker.tsx',
      'components/bpm/RichTextEditor.tsx',
      'components/bpm/TimeInput.tsx',
    ],
    rules: { 'react-hooks/refs': 'warn' },
  },
  {
    files: [
      'app/(app)/modules/asset-manager/[[]domainId[]]/assets/page.tsx',
      'app/(app)/modules/asset-manager/[[]domainId[]]/assignments/page.tsx',
      'app/(app)/modules/asset-manager/[[]domainId[]]/changes/calendar/page.tsx',
      'app/(app)/modules/asset-manager/[[]domainId[]]/changes/page.tsx',
      'app/(app)/modules/asset-manager/[[]domainId[]]/contracts/page.tsx',
      'app/(app)/modules/asset-manager/[[]domainId[]]/knowledge/page.tsx',
      'app/(app)/modules/asset-manager/[[]domainId[]]/page.tsx',
      'app/(app)/modules/asset-manager/[[]domainId[]]/tickets/new/page.tsx',
      'app/(app)/modules/asset-manager/lib/useDomainConfig.ts',
      'app/(app)/modules/ia/page.tsx',
      'app/(app)/modules/multi-langue/simulateur-content.tsx',
      'app/(app)/modules/tableaux-de-bord/simulateur-content.tsx',
      'components/ThemeProvider.tsx',
      'components/bpm/ColorPicker.tsx',
      'components/bpm/FilePreview.tsx',
      'components/bpm/Geofence.tsx',
      'components/bpm/Gps.tsx',
      'components/bpm/Theme.tsx',
      'components/bpm/Tooltip.tsx',
      'components/bpm/Tour.tsx',
      'components/plano/FicheWorkbench.tsx',
    ],
    rules: { 'react-hooks/set-state-in-effect': 'warn' },
  },
  {
    files: [
      'app/(app)/modules/multi-langue/simulateur-content.tsx',
      'components/bpm/NavigationLink.tsx',
    ],
    rules: { 'react-hooks/static-components': 'warn' },
  },
]
