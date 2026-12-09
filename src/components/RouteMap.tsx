import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import type { Route } from '../data/routes';
import { LatLng, makeProjector } from '../lib/geo';
import { colors } from '../theme';

type Props = {
  route: Route;
  width: number;
  height: number;
  position?: LatLng;
  trail?: LatLng[];
  playedIds?: string[];
  activeId?: string;
  compact?: boolean;
};

export function RouteMap({ route, width, height, position, trail, playedIds = [], activeId, compact }: Props) {
  const project = useMemo(
    () => makeProjector([...route.path, ...route.stories.map((s) => s.at)], width, height, route.rotate, compact ? 8 : 22),
    [route, width, height, compact],
  );
  const d = useMemo(() => toPath(route.path.map(project)), [route, project]);
  const trailD = useMemo(() => (trail && trail.length > 1 ? toPath(trail.map(project)) : ''), [trail, project]);
  const me = position ? project(position) : undefined;

  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!me) return;
    const loop = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!me]);

  return (
    <View style={{ width, height }} accessible accessibilityLabel={`Map of ${route.name}`}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id={`g-${route.id}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={route.color} stopOpacity="1" />
            <Stop offset="1" stopColor={colors.moss} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Path d={d} stroke={colors.line} strokeWidth={compact ? 6 : 12} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <Path
          d={d}
          stroke={`url(#g-${route.id})`}
          strokeOpacity={trailD ? 0.35 : 0.9}
          strokeWidth={compact ? 2.5 : 4}
          fill="none"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray={trailD ? '2 8' : undefined}
        />
        {!!trailD && (
          <Path d={trailD} stroke={colors.accent} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        )}
        {!compact &&
          route.stories.map((s) => {
            const pt = project(s.at);
            const played = playedIds.includes(s.id);
            const active = s.id === activeId;
            return (
              <Circle
                key={s.id}
                cx={pt.x}
                cy={pt.y}
                r={active ? 9 : 6}
                fill={active ? colors.accent : played ? colors.moss : colors.bg}
                stroke={active ? colors.text : played ? colors.moss : colors.textDim}
                strokeWidth={2}
              />
            );
          })}
        {me && <Circle cx={me.x} cy={me.y} r={8} fill={colors.text} stroke={colors.accent} strokeWidth={4} />}
      </Svg>
      {me && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pulse,
            {
              left: me.x - 22,
              top: me.y - 22,
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.6] }) }],
            },
          ]}
        />
      )}
    </View>
  );
}

function toPath(pts: { x: number; y: number }[]): string {
  return pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

const styles = StyleSheet.create({
  pulse: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accent,
  },
});
