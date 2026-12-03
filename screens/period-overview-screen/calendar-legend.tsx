import { Text } from "@/ui/text";
import { Box } from "@/ui/box";
import { memo, useCallback, useEffect, useState } from "react";
import { Pressable } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { colors } from "@/constants/colors";
import { typeRole } from "@/constants/typography";
import { useAppSelector } from "@/store/withTypes";
import { isLegendDismissed, markLegendDismissed } from "@/services/legend-storage";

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
  const userUid = useAppSelector((state) => state.auth.userUid);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!userUid) {
      return;
    }
    let cancelled = false;
    isLegendDismissed(userUid).then((dismissed) => {
      if (!cancelled) {
        setVisible(!dismissed);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [userUid]);

  const handleClose = useCallback(() => {
    setVisible(false);
    if (userUid) {
      void markLegendDismissed(userUid);
    }
  }, [userUid]);

  if (!visible) {
    return null;
  }

  return (
    <Box className="mx-4 mt-3 gap-3 rounded-3xl border border-ivory-line bg-ivory-card p-5">
      <Box className="flex-row items-center justify-between gap-3">
        <Text
          className={`${typeRole.cardHeading} min-w-0 flex-1 text-primaryText`}
        >
          {t("calendar.legendTitle")}
        </Text>
        <Pressable
          onPress={handleClose}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t("calendar.legendClose")}
        >
          <X size={20} color={colors.secondaryText} />
        </Pressable>
      </Box>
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
