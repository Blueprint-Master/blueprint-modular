// One fictitious week. Project copies get ordinary, independent, editable
// fields. Nothing is evaluated from the URL or linked to an existing project.
export function weekSample(en, stopped) {
  const days = en ? ["Mon", "Tue", "Wed", "Thu", "Fri"] : ["Lun", "Mar", "Mer", "Jeu", "Ven"];
  const values = [43, 56, stopped ? 0 : 52, 69, 76];
  const target = 300;
  const total = values.reduce((a, b) => a + b, 0);
  const rows = days.map((d, i) => d + " | " + values[i]);
  const lines = rows.join("\n");
  const heading = en ? "Output per day" : "Production par jour";
  const week = en ? "Weekly output" : "Production de la semaine";
  const unit = "kg";
  const label = heading + " · " + unit;
  const series = { title: label, lines };
  const matrix = {
    title: en ? "Daily records" : "Relevés de la semaine",
    lines: (en ? "Day | Output (kg)" : "Jour | Production (kg)") + "\n" + lines,
  };
  const goal = en ? "Minimum target" : "Objectif minimum";
  const period = en ? "Mon–Fri" : "Lun–Ven";
  const progress = { title: week + " · kg", value: String(total), reference: String(target) };
  const fields = {
    metric: {
      title: week, unit, value: String(total), reference: String(target),
      direction: "higher_is_better", referenceUnit: unit, observedPeriod: period, referencePeriod: period,
    },
    metricRow: {
      lines: [week + " | " + total, goal + " | " + target, (en ? "Shortfall" : "Manque") + " | " + (target - total)]
        .map(row => row + " | kg").join("\n"),
    },
    lineChart: { title: heading, unit, lines },
    barChart: { title: heading, unit, lines },
    sparkline: series,
    areaChart: series,
    plotlyChart: series,
    altairChart: series,
    table: matrix,
    dataExplorer: matrix,
    exportButton: { ...matrix, title: en ? "Export daily records" : "Exporter les relevés", body: en ? "output" : "production" },
    progress: { ...progress, title: (en ? "Weekly target" : "Objectif de la semaine") + " · " + target + " kg" },
    progressRing: progress,
    liveGauge: progress,
    labelValue: { title: week, body: total + " kg" },
    comparison: {
      title: en ? "Weekly result" : "Bilan de la semaine",
      lines: (en ? "Basis | Output (kg)" : "Base | Production (kg)") + "\n" +
        goal + " | " + target + "\n" + (en ? "Actual" : "Réalisé") + " | " + total,
    },
  };
  return { fields, total, target };
}

export const weekNames = Object.freeze(Object.keys(weekSample(false, false).fields));
export const weekCount = names => names.filter(name => weekNames.includes(name)).length;
