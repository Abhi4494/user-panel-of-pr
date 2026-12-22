import { WORLD_LAND_PATH } from "./worldMap.generated";

/**
 * The Live Disruption map is a flat (equirectangular) world map, so a [longitude, latitude] pair becomes a point with a
 * plain linear formula and the API can send any coordinates. The land outline in `worldMap.generated.ts` is drawn with
 * these same bounds; change them only together with `scripts/generate-world-map.mjs`.
 */
export const MAP_BOUNDS = { width: 1440, latTop: 84, latBottom: -58 } as const;
export const MAP_HEIGHT = Math.round((MAP_BOUNDS.width * (MAP_BOUNDS.latTop - MAP_BOUNDS.latBottom)) / 360);

export { WORLD_LAND_PATH };

export interface MapPoint {
  x: number;
  y: number;
}

/** [longitude, latitude] in degrees -> a point in the map's own units (0..width, 0..MAP_HEIGHT). */
export function projectLonLat([lon, lat]: [number, number]): MapPoint {
  const { width, latTop, latBottom } = MAP_BOUNDS;
  return {
    x: ((lon + 180) / 360) * width,
    y: ((latTop - lat) / (latTop - latBottom)) * MAP_HEIGHT,
  };
}
