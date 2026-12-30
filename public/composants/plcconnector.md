# bpm.plcConnector

Industrial PLC connection form (Modbus, OPC UA, MQTT, EtherNet/IP). Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Formulaire de configuration de connexion automate industriel (Modbus, OPC UA, MQTT, EtherNet/IP).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.plcConnector({ className: "my-class" })
```

## Props

A star marks a required prop.

```ts
className?: string
  title?: string
  initialProtocol?: PLCProtocol
  initialEndpoint?: string
  initialTopics?: string[]
  configurationOnly?: boolean
  onConnect?: (configuration: PLCConfiguration) => Promise<PLCConnectorResult>
  onTest?: (configuration: PLCConfiguration) => Promise<PLCConnectorResult>
```

## Types

```ts
type PLCProtocol = "modbus-tcp" | "opc-ua" | "mqtt" | "ethernet-ip";
interface PLCConfiguration {
  protocol: PLCProtocol;
  endpoint: string;
  topics: string[];
}
type PLCConnectorResult = { ok: boolean; message?: string };
```

## When to use it

Maquetter les réglages de protocole et de point de terminaison d’un automate industriel.

Avoid: Ne pas interpréter le statut simulé comme une session réseau réelle ni une validation des paramètres.

## Related

[bpm.machineStatus](https://blueprint-modular.com/composants/machinestatus.md) · [bpm.sensorGrid](https://blueprint-modular.com/composants/sensorgrid.md) · [bpm.liveChart](https://blueprint-modular.com/composants/livechart.md)

[Live demo](https://blueprint-modular.com/composants/plcconnector) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
