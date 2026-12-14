import registry from "@blueprint-modular/core/catalogue.json" with { type: "json" };
export default registry.components.map(
  ({ name, fullDescription, description, props, semantics, example }) => {
    const g = semantics.agentGuidance;
    return [
      name.slice(4),
      fullDescription || description,
      [
        g.use,
        g.avoid && "À éviter · " + g.avoid,
        g.pairWith?.length && "Avec " + g.pairWith.join(", "),
      ]
        .filter(Boolean)
        .join(" "),
      props,
      example,
      semantics.status,
    ];
  },
);
