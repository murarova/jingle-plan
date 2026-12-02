import { AccordionTitleText } from "@/ui/accordion";
import { Heading } from "@/ui/heading";
import { Text } from "@/ui/text";
import { Box } from "@/ui/box";
import { memo } from "react";
import { type TextStyle } from "react-native";
import { TaskContext, SummaryContextData } from "@/types";
import { CategoryToggle } from "@/components/common/category-toggle";

const ratingIconStyle: TextStyle = {
  fontSize: 22,
  lineHeight: 32,
};

interface AccordionHeaderProps {
  context: TaskContext;
  isExpanded: boolean;
  getRating: (rate?: number) => { icon: string } | undefined;
  t: (key: string) => string;
  summary: SummaryContextData | null;
}

export const AccordionHeaderContent = memo(
  ({ context, isExpanded, getRating, t, summary }: AccordionHeaderProps) => (
    <>
      <Box className="min-w-0 flex-1 flex-row items-center gap-2">
        <AccordionTitleText className="flex-none">
          <Heading size="md" className="text-primaryText">
            {t(`context.${context}`)}
          </Heading>
        </AccordionTitleText>
        <Text style={ratingIconStyle}>
          {getRating(summary?.[context]?.rate)?.icon}
        </Text>
      </Box>
      <CategoryToggle isExpanded={isExpanded} />
    </>
  )
);

AccordionHeaderContent.displayName = "AccordionHeaderContent";
