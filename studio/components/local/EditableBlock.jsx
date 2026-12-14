import React from "react";

// The catalogue has drag interactions for domain objects, but no editor surface
// that reorders arbitrary blueprint blocks in an external spec.
export default function EditableBlock({
  index,
  onMove,
  style,
  children,
  active,
}) {
  const [over, setOver] = React.useState(false);
  return (
    <div
      className={"block-anchor" + (over ? " drag-over" : "")}
      style={style}
      draggable={active}
      onDragStart={(event) => {
        if (!active) return;
        event.dataTransfer.setData("application/x-studio-block", String(index));
        event.dataTransfer.effectAllowed = "move";
      }}
      onDragOver={(event) => {
        if (
          active &&
          event.dataTransfer.types.includes("application/x-studio-block")
        ) {
          event.preventDefault();
          setOver(true);
        }
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        setOver(false);
        const value = event.dataTransfer.getData("application/x-studio-block");
        if (active && /^\d+$/.test(value)) {
          event.preventDefault();
          onMove(Number(value), index);
        }
      }}
    >
      {children}
    </div>
  );
}
