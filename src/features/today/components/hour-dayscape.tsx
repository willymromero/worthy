import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";

import { useColorScheme } from "@/hooks/use-color-scheme";

import { getDayscapeState } from "../mappers/get-dayscape-state";

const SCENE_WIDTH = 360;
const SCENE_HEIGHT = 112;
const CELESTIAL_RADIUS = 12;
const GLOW_RADIUS = 24;
const PINE_TREE_X = 118;

type HourDayscapeProps = {
  hour: number;
  idPrefix: string;
  tall?: boolean;
};

type CelestialBodyProps = {
  cx: number;
  cy: number;
  opacity: number;
  coreColor: string;
  glowId: string;
};

function CelestialBody({
  cx,
  cy,
  opacity,
  coreColor,
  glowId,
}: CelestialBodyProps) {
  if (opacity <= 0) {
    return null;
  }

  return (
    <>
      <Circle
        cx={cx}
        cy={cy}
        fill={`url(#${glowId})`}
        opacity={opacity * 0.85}
        r={GLOW_RADIUS}
      />
      <Circle
        cx={cx}
        cy={cy}
        fill={coreColor}
        opacity={opacity}
        r={CELESTIAL_RADIUS}
      />
      <Circle
        cx={cx - 3}
        cy={cy - 3}
        fill="#FFFFFF"
        opacity={opacity * 0.35}
        r={CELESTIAL_RADIUS * 0.35}
      />
    </>
  );
}

function PineTree({
  x,
  trunkColor,
  foliageColor,
}: {
  x: number;
  trunkColor: string;
  foliageColor: string;
}) {
  return (
    <>
      <Path
        d={`M ${x} 98 L ${x + 4} 98 L ${x + 4} 90 L ${x} 90 Z`}
        fill={trunkColor}
      />
      <Path
        d={`M ${x - 8} 90 L ${x + 12} 90 L ${x + 2} 76 Z`}
        fill={foliageColor}
      />
      <Path
        d={`M ${x - 6} 82 L ${x + 10} 82 L ${x + 2} 68 Z`}
        fill={foliageColor}
      />
      <Path
        d={`M ${x - 5} 74 L ${x + 9} 74 L ${x + 2} 62 Z`}
        fill={foliageColor}
      />
    </>
  );
}

function MeadowField({
  fill,
  shadowFill,
}: {
  fill: string;
  shadowFill: string;
}) {
  return (
    <>
      <Path
        d="M 0 112 L 0 100 L 64 97 L 118 96 L 178 97 L 238 100 L 288 106 L 320 112 Z"
        fill={fill}
      />
      <Path
        d="M 104 98 L 132 96 L 136 98 L 108 100 Z"
        fill={shadowFill}
        opacity={0.5}
      />
    </>
  );
}

function Mountains({
  backFill,
  frontGradientId,
}: {
  backFill: string;
  frontGradientId: string;
}) {
  return (
    <>
      <Path
        d="M 206 112 L 226 84 L 250 92 L 274 74 L 298 86 L 324 78 L 360 112 Z"
        fill={backFill}
      />
      <Path
        d="M 218 112 L 240 64 L 264 80 L 288 52 L 312 68 L 332 44 L 352 66 L 360 112 Z"
        fill={`url(#${frontGradientId})`}
      />
    </>
  );
}

function Stars({ opacity }: { opacity: number }) {
  if (opacity <= 0) {
    return null;
  }

  const stars = [
    { cx: 118, cy: 22, r: 1.2 },
    { cx: 152, cy: 16, r: 1.0 },
    { cx: 186, cy: 28, r: 1.1 },
    { cx: 214, cy: 18, r: 0.9 },
    { cx: 142, cy: 34, r: 0.8 },
  ];

  return (
    <>
      {stars.map((star) => (
        <Circle
          key={`${star.cx}-${star.cy}`}
          cx={star.cx}
          cy={star.cy}
          fill="#FFFFFF"
          opacity={opacity * 0.7}
          r={star.r}
        />
      ))}
    </>
  );
}

export function HourDayscape({ hour, idPrefix, tall = false }: HourDayscapeProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const hourFraction = hour + 0.5;

  const state = useMemo(
    () => getDayscapeState(hourFraction, isDark),
    [hourFraction, isDark],
  );

  const skyId = `${idPrefix}-sky`;
  const sunGlowId = `${idPrefix}-sun-glow`;
  const moonGlowId = `${idPrefix}-moon-glow`;
  const mountainFrontId = `${idPrefix}-mountain-front`;
  const { mountains } = state;
  const sunX = state.sun.position.x * SCENE_WIDTH;
  const sunY = state.sun.position.y * SCENE_HEIGHT;
  const moonX = state.moon.position.x * SCENE_WIDTH;
  const moonY = state.moon.position.y * SCENE_HEIGHT;
  const starOpacity = state.showStars ? 1 : 0;

  const treeFoliage = isDark ? "#4F6E58" : "#4A7A58";
  const treeTrunk = isDark ? "#5C4A3A" : "#7A6048";
  const sunCore = isDark ? "#F5C542" : "#F5B942";
  const sunGlow = isDark ? "#F5C542" : "#FFD56B";
  const moonCore = isDark ? "#D8DCE8" : "#EEF1F8";
  const moonGlow = isDark ? "#A8B0C8" : "#C8D0E0";

  return (
    <View pointerEvents="none" style={styles.container}>
      <Svg
        height="100%"
        preserveAspectRatio={tall ? "xMidYMax slice" : "xMidYMid slice"}
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
        width="100%"
      >
        <Defs>
          <LinearGradient id={skyId} x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={state.sky.top} />
            <Stop offset="0.55" stopColor={state.sky.middle} />
            <Stop offset="1" stopColor={state.sky.bottom} />
          </LinearGradient>
          <RadialGradient id={sunGlowId} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={sunGlow} stopOpacity="0.9" />
            <Stop offset="1" stopColor={sunGlow} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id={moonGlowId} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={moonGlow} stopOpacity="0.85" />
            <Stop offset="1" stopColor={moonGlow} stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id={mountainFrontId} x1="0" x2="0" y1="1" y2="0">
            <Stop offset="0" stopColor={mountains.front} />
            <Stop offset="0.62" stopColor={mountains.front} />
            <Stop offset="0.82" stopColor={mountains.snow} />
            <Stop offset="1" stopColor={mountains.snowHighlight} />
          </LinearGradient>
        </Defs>

        <Path
          d={`M 0 0 H ${SCENE_WIDTH} V ${SCENE_HEIGHT} H 0 Z`}
          fill={`url(#${skyId})`}
        />

        <Stars opacity={starOpacity} />

        <CelestialBody
          coreColor={sunCore}
          cx={sunX}
          cy={sunY}
          glowId={sunGlowId}
          opacity={state.sun.opacity}
        />
        <CelestialBody
          coreColor={moonCore}
          cx={moonX}
          cy={moonY}
          glowId={moonGlowId}
          opacity={state.moon.opacity}
        />

        <Mountains
          backFill={mountains.back}
          frontGradientId={mountainFrontId}
        />
        <MeadowField
          fill={mountains.field}
          shadowFill={mountains.fieldShadow}
        />
        <PineTree
          foliageColor={treeFoliage}
          trunkColor={treeTrunk}
          x={PINE_TREE_X}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
});
