import { Text } from "@/ui/text";
import { Box } from "@/ui/box";
import { memo } from "react";
import Svg, { Circle } from "react-native-svg";
import { useTranslation } from "react-i18next";
import { colors } from "@/constants/colors";
import { typeRole } from "@/constants/typography";

const SIZE = 28;
const STROKE = 2;
const RADIUS = (SIZE - STROKE) / 2;
const CENTER = SIZE / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const LEGEND = [
  { progress: 0, labelKey: "calendar.legendEmpty" },
  { progress: 50, labelKey: "calendar.legendHalf" },
  { progress: 100, labelKey: "calendar.legendFull" },
] as const;

function LegendRing({ progress }: { progress: number }) {
  const dash = (progress / 100) * CIRCUMFERENCE;

  return (
    <Svg width={SIZE} height={SIZE}>
      <Circle
        cx={CENTER}
        cy={CENTER}
        r={RADIUS}
        stroke={colors.green400}
        strokeOpacity={0.18}
        strokeWidth={STROKE}
        fill="none"
      />
      {progress >= 100 ? (
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          stroke={colors.green400}
          strokeWidth={STROKE}
          fill="none"
        />
      ) : progress > 0 ? (
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          stroke={colors.green400}
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
        />
      ) : null}
    </Svg>
  );
}

export const CalendarLegend = memo(() => {
  const { t } = useTranslation();

  return (
    <Box className="mx-4 mt-3 gap-3 rounded-3xl border border-ivory-line bg-ivory-card p-5">
      {LEGEND.map((item) => (
        <Box key={item.labelKey} className="flex-row items-center gap-3">
          <LegendRing progress={item.progress} />
          <Text
            className={`${typeRole.secondary} min-w-0 flex-1 text-primaryText`}
          >
            {t(item.labelKey)}
          </Text>
        </Box>
      ))}
    </Box>
  );
});

CalendarLegend.displayName = "CalendarLegend";
