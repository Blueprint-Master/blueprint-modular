// Opt-in exercise used by the four host adapters. It operates the actual controls.
if (location.search === "?check=1")
  window.addEventListener("load", async () => {
    const log = [];
    const until = () => new Promise((r) => setTimeout(r, 110));
    const get = (x) => document.querySelector(x);
    const check = (name, b) => {
      if (!b) throw Error(name);
      log.push(name);
    };
    try {
      await document.fonts.ready;
      await document.fonts.load('16px "DM Sans"');
      await until();
      check("font", document.fonts.check('16px "DM Sans"'));
      check(
        "mounted",
        document.querySelectorAll("[data-proof]").length === 14 &&
          document.querySelectorAll(".bpm-portable").length === 16,
      );
      check("layout", document.documentElement.scrollWidth <= innerWidth + 1);
      check(
        "target",
        get("[data-proof=quantityStepper] button").getBoundingClientRect()
          .height >= 48,
      );
      get("[data-proof=quantityStepper] button:last-child").click();
      await until();
      check(
        "quantity",
        get("[data-proof=quantityStepper] output").textContent === "4",
      );
      get(".bpm-create-action").click();
      await until();
      check("dialog", get("dialog").open);
      get("dialog button").click();
      await until();
      check(
        "choice",
        get("[data-proof=creationMenu] output").textContent === "À la main" &&
          !get("dialog").open,
      );
      const fab = get(".bpm-create-action"),
        box = fab.getBoundingClientRect();
      check(
        "round",
        box.width === box.height &&
          getComputedStyle(fab).borderRadius === "50%" &&
          box.width >= 56,
      );
      check(
        "specimen",
        get(".bpm-specimen").textContent.includes("L’heure bleue") &&
          getComputedStyle(get(".bpm-specimen div")).fontFamily.includes(
            "DM Sans",
          ),
      );
      const at = (key, selector) =>
        get('[data-proof="' + key + '"] ' + selector);
      at("reviewCard", "button").click();
      at("swatchPicker", "label:last-child input").click();
      at("checklist", "input").click();
      await until();
      check(
        "recall",
        at("reviewCard", "button").getAttribute("aria-expanded") === "true",
      );
      check("swatch", at("swatchPicker", "label:last-child input").checked);
      check("tasks", at("checklist", "output").textContent.startsWith("1 / 2"));
      check("zones", at("worldClock", "time").textContent.includes("10:30"));
      at("tagEditor", "button[aria-label]").click();
      await until();
      check(
        "tags",
        at("tagEditor", "button[aria-label]").textContent.includes("Paris"),
      );
      at("passwordField", "button").click();
      await until();
      check("reveal", at("passwordField", "input").type === "text");
      at("passwordField", "button").click();
      await until();
      check("hidden", at("passwordField", "input").type === "password");
      at("copyField", "button").click();
      await until();
      check(
        "denied",
        at("copyField", "[role=status]").textContent.includes("manuellement"),
      );
      check("no-default", at("conflictResolver", "button").disabled);
      at("conflictResolver", "label:last-of-type input").click();
      await until();
      at("conflictResolver", "button").click();
      await until();
      check(
        "both",
        at("conflictResolver", "output").textContent.includes("Les deux"),
      );
      at("undoNotice", "button").click();
      await until();
      check(
        "undo",
        at("undoNotice", "button").textContent.includes("à nouveau"),
      );
      at("errorSummary", "button").click();
      await until();
      const search = get('input[type="search"]');
      check("focus", document.activeElement === search);
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      ).set.call(search, "quantite");
      search.dispatchEvent(new Event("input", { bubbles: true }));
      await until();
      check("search", document.querySelectorAll("[data-proof]").length === 1);
      get(".filters button").click();
      await until();
      check(
        "clear",
        search.value === "" &&
          document.querySelectorAll("[data-proof]").length === 14,
      );
      search.blur();
      get("#theme").click();
      get("#lang").click();
      await until();
      check(
        "dark",
        get("main").dataset.theme === "dark" &&
          getComputedStyle(get("main")).backgroundColor === "rgb(12, 27, 44)",
      );
      check("en", get("h1").textContent === "Component proofs");
      get("[data-proof=syncStatus] button").click();
      await until();
      check(
        "retry",
        get("[data-proof=syncStatus] [role=status]").textContent === "Synced",
      );
      get(".filters .bpm-segment:last-child input").click();
      await until();
      check("filter", document.querySelectorAll("[data-proof]").length === 6);
      check("overflow", document.documentElement.scrollWidth <= innerWidth + 1);
      document.title = "PASS " + log.length;
    } catch (e) {
      document.title = "FAIL " + e.message;
    }
    console.log(
      "MODULAR_QA " + document.title + " " + innerWidth + " " + log.join(" "),
    );
  });
