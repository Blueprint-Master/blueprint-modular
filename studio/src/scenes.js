import { weekSample } from "./week.js";

// Only these public choices can travel from the site to a new project.
const cities = [
  ["tokyo", "Tokyo", "Asia/Tokyo"],
  ["paris", "Paris", "Europe/Paris"],
  ["new-york", "New York", "America/New_York"],
];
export function choices(target, en) {
  switch (target) {
    case "site":
    case "app": return cities.map(([key, label]) => ({key, label}));
    case "desktop": return [
      {key:"week", label:en ? "Full week" : "Semaine complète"},
      {key:"stop", label:en ? "Wednesday off" : "Arrêt mercredi"},
    ];
    case "extension": return [
      {key:"notes", label:en ? "Notebook" : "Carnet"},
      {key:"tasks", label:en ? "Tasks" : "Tâches"},
    ];
    default: return [];
  }
}

// Always start with the pristine sample. Never apply presets to a user's work.
export function configureSample(project, variant) {
  const { target, pages, lang } = project;
  const en = lang === "en";
  if (target === "extension") {
    return variant === "tasks" ? { ...project, pages: [pages[1], pages[0], ...pages.slice(2)] } : project;
  }
  let edit;
  if (target === "desktop") {
    const {fields} = weekSample(en, variant === "stop");
    const data = {metrics:fields.metricRow, lineChart:fields.lineChart, table:fields.table};
    edit = b => Object.hasOwn(data,b.type) ? {...b,...data[b.type]} : b;
  } else {
    const city = cities.find(([key]) => key === variant);
    if (!city || (target !== "site" && target !== "app")) return project;
    const [,title,zone] = city;
    edit = b => b.type === "hero" ? {...b,zone} : b.type === "dial" ? {...b,title,zone} : b;
  }
  return {...project,pages:pages.map(page=>({...page,blocks:page.blocks.map(edit)}))};
}
