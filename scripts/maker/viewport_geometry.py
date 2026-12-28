"""Measure horizontal fit of a grid and its interactive content in a browser."""

def measure_grid(grid):
    return grid.evaluate("""grid => {
      const bounds = node => {
        const {left, right, top, width} = node.getBoundingClientRect();
        return {left, right, top, width};
      };
      const visible = node => node.getClientRects().length > 0;
      const controls = 'button, input, select, textarea, a[href], [role="button"]';
      const cards = [...grid.children].filter(visible).map(card => ({
        ...bounds(card),
        overflow: Math.max(0, card.scrollWidth - card.clientWidth),
        controls: [...card.querySelectorAll(controls)].filter(visible).map(bounds)
      }));
      const tracks = getComputedStyle(grid).gridTemplateColumns.split(' ');
      return {viewport: document.documentElement.clientWidth, grid: bounds(grid),
              columns: tracks.filter(track => parseFloat(track) > 0).length, cards};
    }""")


def horizontal_failures(layout, tolerance=1):
    """Report elements extending past the viewport or their enclosing card/grid."""
    viewport = layout["viewport"]
    grid = layout["grid"]
    failures = []

    def outside(item, left, right):
        return item["left"] < left - tolerance or item["right"] > right + tolerance

    if outside(grid, 0, viewport):
        failures.append("grid")
    for index, card in enumerate(layout["cards"]):
        if outside(card, max(0, grid["left"]), min(viewport, grid["right"])) or card["overflow"] > tolerance:
            failures.append(f"card {index + 1}")
        for num, control in enumerate(card["controls"], 1):
            if outside(control, max(0, card["left"]), min(viewport, card["right"])):
                failures.append(f"card {index + 1}, control {num}")
    return failures
