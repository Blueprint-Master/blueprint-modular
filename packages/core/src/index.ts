import "./variables.css";
export { bpm } from "./bpm";
export type { ChatProps } from "./bpm";
export { interpret, judgmentLabel, judgmentColor, trendArrow } from "../../../components/bpm/interpret";
export type { InterpretContext, InterpretValue, MeasureBasis, Judgment } from "../../../components/bpm/interpret";
export type { TableColumn } from "./bpm";
// Public data contracts and deterministic scene builders, alongside the bpm namespace.
export { projectSpatial, orbitalPosition, seededRandom, greatCircle, geoPath, projectGeo,
  resolveOrbitalSystem, createSolarSystemBodies, createGalaxyParticles,
  CARTOGRAPHIC_THEMES, createMapRaster, mapColorAt, normalizeMapFeatures, matchesMapFilters, resolveMapStyle,
  resolveMapLayers, setMapLayerVisibility } from "../../../components/bpm";
export type {
  CelestialBodyProps, CelestialSceneProps, CelestialObject, CelestialParticle, CelestialPath, CelestialRenderContext,
  OrbitalSystemProps, OrbitalBody, SolarSystemProps, GalaxyViewProps, MoonPhaseProps,
  AircraftMarkerProps, FlightMapProps, FlightPosition, FlightRoute, AirportPosition,
  FlightInstrumentsProps, FlightProfileProps, FlightProfilePoint, AirportBoardProps, AirportFlight,
  SeatMapProps, CabinRow, CabinSeat, SpatialPoint, ProjectedPoint, SceneCamera, OrbitalElements, GeoPosition,
  CartographicMapProps, MapLayerControlProps, MapLegendProps, MapLegendItem, MapRenderContext,
  MapPosition, MapGeometry, MapFeature, MapFeatureData, MapBounds, MapProjection, MapSource,
  MapColorStop, MapFilter, MapFeatureStyle, MapStyleRule, MapLayerGroup, MapLayerBase, MapVectorLayer,
  MapTileLayer, MapWmsLayer, MapImageLayer, MapRasterLayer, MapCustomLayer, CartographicLayer, MapLayerState,
  MapFeatureSelection, CartographicTheme, ResolvedMapLayer,
} from "../../../components/bpm";

export { NavigationLinkProvider } from "../../../components/bpm/NavigationLink";

export { SkeletonLayout, type SkeletonAssembly } from "../../../components/bpm/SkeletonLayout";

export { useScreenWakeLock, type ScreenWakeDuration } from "../../../components/bpm/useScreenWakeLock";

export { BpmI18nProvider } from "../../../components/bpm/i18n";
import "./portable.css";
