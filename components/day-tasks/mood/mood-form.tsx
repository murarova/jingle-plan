import { HStack } from "@/ui/hstack";
import { VStack } from "@/ui/vstack";
import { useTranslation } from "react-i18next";
import { memo } from "react";
import { TaskOutputType } from "@/constants";
import { AppButton, AutoGrowingTextarea, ImagePicker } from "../../common";

interface MoodFormProps {
  text: string;
  taskOutputType: TaskOutputType;
  onTextChange: (text: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  image: any;
  isImageLoading: boolean;
  setImageLoading: (loading: boolean) => void;
  setImage: (image: any) => void;
  isEditable: boolean;
  autoFocus?: boolean;
}

export const MoodForm = memo(
  ({
    text,
    taskOutputType,
    onTextChange,
    onSubmit,
    onCancel,
    image,
    isImageLoading,
    setImageLoading,
    setImage,
    isEditable,
    autoFocus = false,
  }: MoodFormProps) => {
    const { t } = useTranslation();

    const showText =
      taskOutputType === TaskOutputType.Text ||
      taskOutputType === TaskOutputType.TextPhoto;
    const showImage =
      taskOutputType === TaskOutputType.Image ||
      taskOutputType === TaskOutputType.TextPhoto;

    return (
      <VStack space="md" className="w-full">
        {showText && (
          <AutoGrowingTextarea
            value={text}
            onChangeText={onTextChange}
            autoFocus={autoFocus}
            placeholder={t("screens.tasksOfTheDay.textareaPlaceholder")}
            containerStyle={{ marginBottom: 16 }}
          />
        )}
        {showImage && (
          <ImagePicker
            setIsImageLoading={setImageLoading}
            isImageLoading={isImageLoading}
            edit={true}
            setImage={setImage}
            image={image}
          />
        )}
        {isEditable && (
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
        )}
      </VStack>
    );
  },
);

MoodForm.displayName = "MoodForm";
