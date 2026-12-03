import { HStack } from "@/ui/hstack";
import { VStack } from "@/ui/vstack";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { HappySlider } from "./happy-slider";
import { AppButton, AutoGrowingTextarea } from "../../common";

interface SummaryFormProps {
  text: string;
  rate: number;
  onTextChange: (text: string) => void;
  onRateChange: (rate: number) => void;
  onSubmit: () => void;
  onCancel: () => void;
  autoFocus?: boolean;
}

export const SummaryForm = memo(
  ({
    text,
    rate,
    onTextChange,
    onRateChange,
    onSubmit,
    onCancel,
    autoFocus = false,
  }: SummaryFormProps) => {
    const { t } = useTranslation();

    return (
      <VStack space="md" className="w-full">
        <HappySlider rate={rate} setRate={onRateChange} isDisabled={false} />
        <VStack className="w-full">
          <AutoGrowingTextarea
            value={text}
            onChangeText={onTextChange}
            autoFocus={autoFocus}
            placeholder={t("screens.tasksOfTheDay.textareaPlaceholder")}
          />
          <HStack className="mt-2 w-full gap-3">
            <AppButton
              variant="secondary"
              label={t("common.cancel")}
              onPress={onCancel}
              className="min-w-0 flex-1 basis-0"
            />
            <AppButton
              label={t("screens.tasksOfTheDay.submitBtnText")}
              onPress={onSubmit}
              className="min-w-0 flex-1 basis-0"
            />
          </HStack>
        </VStack>
      </VStack>
    );
  },
);

SummaryForm.displayName = "SummaryForm";
