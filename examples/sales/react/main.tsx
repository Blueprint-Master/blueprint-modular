import { useState } from "react";
import { createRoot } from "react-dom/client";
import { BpmI18nProvider, bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/complete.css";
import data from "../data.json";

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

function Sales() {
  const [orders, setOrders] = useState(data.orders);
  const [client, setClient] = useState("");
  const [region, setRegion] = useState("North");
  const [amount, setAmount] = useState<number | null>(null);
  const [tried, setTried] = useState(false);
  const missing = { client: !client.trim(), amount: !amount || amount <= 0 };
  const total = orders.reduce((sum, o) => sum + o.amount, 0);

  function add() {
    setTried(true);
    if (missing.client || missing.amount) return;
    setOrders([...orders, { client: client.trim(), region, amount: amount! }]);
    setClient("");
    setAmount(null);
    setTried(false);
  }

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: 20, display: "grid", gap: 24 }}>
      {bpm.title({ children: "Sales review" })}
      {bpm.metricRow({
        children: (
          <>
            {bpm.metric({ label: "Revenue", value: total, currency: "EUR", valueLocale: "en-US", valueDecimals: 0, context: { reference: data.budget, direction: "higher_is_better" } })}
            {bpm.metric({ label: "Orders", value: orders.length })}
          </>
        ),
      })}
      {bpm.lineChart({ data: data.months, height: 220 })}
      {bpm.table({
        columns: [
          { key: "client", label: "Client" },
          { key: "region", label: "Region" },
          { key: "amount", label: "Amount", align: "right", render: (v) => money(Number(v)) },
        ],
        data: orders,
        defaultSortColumn: "amount",
        defaultSortDirection: "desc",
      })}
      <form noValidate style={{ display: "grid", gap: 12, maxWidth: 360 }} onSubmit={(e) => { e.preventDefault(); add(); }}>
        {bpm.input({ label: "Client", value: client, onChange: setClient, error: tried && missing.client ? "Enter a client" : null })}
        {bpm.selectbox({ label: "Region", options: ["North", "South", "West"], value: region, onChange: setRegion })}
        {bpm.numberInput({ label: "Amount", value: amount, onChange: setAmount, min: 1, error: tried && missing.amount ? "Enter an amount above zero" : null })}
        {bpm.button({ children: "Add order", type: "submit" })}
      </form>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<BpmI18nProvider locale="en"><Sales /></BpmI18nProvider>);
