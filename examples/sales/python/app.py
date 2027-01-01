import json
from pathlib import Path

import bpm

data = json.loads((Path(__file__).parent.parent / "data.json").read_text(encoding="utf-8"))
orders = data["orders"]

bpm.set_page_config(page_title="Sales review", locale="en")
bpm.title("Sales review")
bpm.metric_row([
    bpm.metric("Revenue", sum(order["amount"] for order in orders),
               context={"reference": data["budget"], "direction": "higher_is_better"}),
    bpm.metric("Orders", len(orders)),
])
bpm.line_chart(data["months"])
bpm.table(orders)
