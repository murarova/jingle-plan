import type { TextStyle } from "react-native";
import { colors } from "@/constants/colors";
import { bodyFontSize, systemFontFamily } from "@/constants/typography";

export const textareaText: TextStyle = {
  width: "100%",
  paddingHorizontal: 16,
  fontFamily: systemFontFamily,
  fontSize: bodyFontSize,
  lineHeight: 24,
  color: colors.primaryText,
};
