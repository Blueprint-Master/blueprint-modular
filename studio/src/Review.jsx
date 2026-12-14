import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Product } from "./Product.jsx";
import { sheet } from "./engine.js";
import css from "./product.css?raw";
import { Scan } from "lucide-react";
const widths = [320, 390, 768, 1280];
export function Review({ p, go }) {
  const ref = useRef(),
    generation = useRef(0);
  const [count, update] = useState(null),
    [issues, report] = useState([]);
  const total = p.pages.length * widths.length;
  useEffect(() => {
    update(null);
    report([]);
    return () => {
      generation.current++;
    };
  }, [p]);
  async function scan() {
    const seq = ++generation.current;
    update(0);
    report([]);
    const frame = ref.current,
      d = frame.contentDocument;
    d.head.replaceChildren();
    const s = d.createElement("style");
    s.textContent = sheet(p) + css;
    d.head.append(s);
    const mount = d.createElement("div");
    d.body.replaceChildren(mount);
    const root = createRoot(mount);
    const results = [];
    let done = 0;
    try {
      for (const q of p.pages) {
        flushSync(() =>
          root.render(
            <Product
              p={p}
              screen={q.id}
              store={{ get: () => null, put: () => {} }}
              onGo={() => {}}
            />,
          ),
        );
        void mount.offsetWidth;
        await Promise.all([
          d.fonts.ready,
          ...Array.from(d.images, (img) =>
            img
              .decode()
              .catch(() => results.push({ q, msg: "Image illisible" })),
          ),
        ]);
        for (const w of widths) {
          if (generation.current !== seq) return;
          frame.width = String(w);
          await new Promise((resolve) => requestAnimationFrame(resolve));
          if (generation.current !== seq) return;
          const bounds = d.documentElement;
          const overflow = bounds.scrollWidth - bounds.clientWidth;
          if (overflow > 1)
            results.push({
              q,
              msg: w + " px · débordement de " + overflow + " px",
            });
          if (
            [...mount.querySelectorAll("button,a,input,select,textarea")].some(
              (b) =>
                b.getClientRects().length &&
                !b.textContent.trim() &&
                !b.getAttribute("aria-label") &&
                !b.labels?.length,
            )
          )
            results.push({ q, msg: w + " px · commande à nommer" });
          update(++done);
        }
      }
      report(results);
    } catch {
      report([{ q: p.pages[0], msg: "Mesure interrompue, relancer le test." }]);
      update(total);
    } finally {
      root.unmount();
    }
  }
  const running = count != null && count < total;
  return (
    <>
      <button className="specimen" onClick={scan} disabled={running}>
        <Scan />
        {running ? count + " / " + total : "Tester les largeurs"}
      </button>
      <p>320, 390, 768 et 1 280 px · mesures dans ce navigateur.</p>
      {count === total && (
        <p role="status">
          {total} rendus ·{" "}
          {issues.length
            ? issues.length + " signalement(s)"
            : "aucun débordement horizontal ni commande sans nom détectés."}
        </p>
      )}
      {issues.map(({ q, msg }, i) => (
        <button className="issue" key={i} onClick={() => go(q.id)}>
          {q.name} · {msg}
        </button>
      ))}
      <iframe
        ref={ref}
        title="Mesures"
        aria-hidden="true"
        tabIndex={-1}
        height="820"
        style={{
          position: "fixed",
          left: "-5000px",
          top: 0,
          border: 0,
          visibility: "hidden",
          pointerEvents: "none",
        }}
      />
    </>
  );
}
