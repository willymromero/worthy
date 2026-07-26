import { lerpHexColors } from "./get-swipe-tint-color";

export type DayscapePoint = {
  x: number;
  y: number;
};

export type DayscapeSky = {
  top: string;
  middle: string;
  bottom: string;
};

export type DayscapeCelestial = {
  position: DayscapePoint;
  opacity: number;
};

export type DayscapeState = {
  sky: DayscapeSky;
  sun: DayscapeCelestial;
  moon: DayscapeCelestial;
  showStars: boolean;
  mountains: DayscapeMountainPalette;
};

export type DayscapeMountainPalette = {
  back: string;
  front: string;
  snow: string;
  snowHighlight: string;
  field: string;
  fieldShadow: string;
};

const ARC_X_START = 0.28;
const ARC_X_END = 0.82;
const ARC_Y_BASE = 0.68;
const ARC_Y_PEAK = 0.14;

type SkyKeyframe = {
  hour: number;
  sky: DayscapeSky;
};

const LIGHT_SKY_KEYFRAMES: SkyKeyframe[] = [
  {
    hour: 0,
    sky: { top: "#1A1C3A", middle: "#2D3560", bottom: "#4A5580" },
  },
  {
    hour: 6,
    sky: { top: "#FFB88C", middle: "#FFD4A8", bottom: "#FFF0E0" },
  },
  {
    hour: 12,
    sky: { top: "#87CEEB", middle: "#B8E0F5", bottom: "#F9F7F0" },
  },
  {
    hour: 18,
    sky: { top: "#E08E6D", middle: "#F5B896", bottom: "#F9E8D8" },
  },
  {
    hour: 24,
    sky: { top: "#1A1C3A", middle: "#2D3560", bottom: "#4A5580" },
  },
];

const DARK_SKY_KEYFRAMES: SkyKeyframe[] = [
  {
    hour: 0,
    sky: { top: "#0E1018", middle: "#1A1C24", bottom: "#252830" },
  },
  {
    hour: 6,
    sky: { top: "#3D2E28", middle: "#4A3A32", bottom: "#2A2520" },
  },
  {
    hour: 12,
    sky: { top: "#2A3548", middle: "#353945", bottom: "#1A1C24" },
  },
  {
    hour: 18,
    sky: { top: "#4A3028", middle: "#3A2824", bottom: "#252830" },
  },
  {
    hour: 24,
    sky: { top: "#0E1018", middle: "#1A1C24", bottom: "#252830" },
  },
];

export function getDayscapeArcPosition(t: number): DayscapePoint {
  const clamped = Math.min(Math.max(t, 0), 1);

  return {
    x: ARC_X_START + clamped * (ARC_X_END - ARC_X_START),
    y: ARC_Y_BASE - Math.sin(clamped * Math.PI) * (ARC_Y_BASE - ARC_Y_PEAK),
  };
}

function getSunArcT(hourFraction: number): number {
  return (hourFraction - 6) / 12;
}

function getMoonArcT(hourFraction: number): number {
  const nightHour = (hourFraction + 6) % 24;
  return nightHour / 12;
}

function getSunOpacity(hourFraction: number): number {
  if (hourFraction < 5 || hourFraction > 19) {
    return 0;
  }

  if (hourFraction < 6) {
    return hourFraction - 5;
  }

  if (hourFraction > 18) {
    return 19 - hourFraction;
  }

  return 1;
}

function getMoonOpacity(hourFraction: number): number {
  if (hourFraction >= 6 && hourFraction <= 18) {
    return 0;
  }

  if (hourFraction < 6) {
    if (hourFraction < 5) {
      return 1;
    }

    return 6 - hourFraction;
  }

  if (hourFraction < 19) {
    return hourFraction - 18;
  }

  return 1;
}

function lerpSky(
  from: DayscapeSky,
  to: DayscapeSky,
  progress: number,
): DayscapeSky {
  return {
    top: lerpHexColors(from.top, to.top, progress),
    middle: lerpHexColors(from.middle, to.middle, progress),
    bottom: lerpHexColors(from.bottom, to.bottom, progress),
  };
}

function getSkyForHour(hourFraction: number, isDark: boolean): DayscapeSky {
  const keyframes = isDark ? DARK_SKY_KEYFRAMES : LIGHT_SKY_KEYFRAMES;
  const hour = ((hourFraction % 24) + 24) % 24;

  for (let index = 0; index < keyframes.length - 1; index += 1) {
    const current = keyframes[index];
    const next = keyframes[index + 1];

    if (hour >= current.hour && hour <= next.hour) {
      const span = next.hour - current.hour;
      const progress = span === 0 ? 0 : (hour - current.hour) / span;
      return lerpSky(current.sky, next.sky, progress);
    }
  }

  return keyframes[0].sky;
}

export function getMountainPalette(
  sky: DayscapeSky,
  isDark: boolean,
): DayscapeMountainPalette {
  const frontAnchor = isDark ? "#556275" : "#5A6778";
  const backAnchor = isDark ? "#465268" : "#4A5568";
  const skyTint = isDark ? 0.18 : 0.14;
  const front = lerpHexColors(frontAnchor, sky.bottom, skyTint);
  const back = lerpHexColors(backAnchor, sky.bottom, skyTint + 0.06);
  const snowBase = isDark ? "#C4CCD8" : "#E4EAF2";
  const snow = lerpHexColors(snowBase, sky.middle, isDark ? 0.2 : 0.16);
  const snowHighlight = lerpHexColors(snow, "#FFFFFF", isDark ? 0.42 : 0.55);
  const field = lerpHexColors(
    sky.bottom,
    isDark ? "#3A5244" : "#5E9168",
    isDark ? 0.52 : 0.62,
  );
  const fieldShadow = lerpHexColors(
    field,
    isDark ? "#2A3830" : "#4A7352",
    0.32,
  );

  return {
    back,
    front,
    snow,
    snowHighlight,
    field,
    fieldShadow,
  };
}

export function getDayscapeState(
  hourFraction: number,
  isDark = false,
): DayscapeState {
  const sunT = getSunArcT(hourFraction);
  const moonT = getMoonArcT(hourFraction);
  const sunOpacity = getSunOpacity(hourFraction);
  const moonOpacity = getMoonOpacity(hourFraction);
  const hour = ((hourFraction % 24) + 24) % 24;
  const sky = getSkyForHour(hourFraction, isDark);

  return {
    sky,
    sun: {
      position: getDayscapeArcPosition(sunT),
      opacity: sunOpacity,
    },
    moon: {
      position: getDayscapeArcPosition(moonT),
      opacity: moonOpacity,
    },
    showStars: hour < 6 || hour >= 19,
    mountains: getMountainPalette(sky, isDark),
  };
}
