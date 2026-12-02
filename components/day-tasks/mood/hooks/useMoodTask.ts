import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";
import * as Haptics from "expo-haptics";
import uuid from "react-native-uuid";
import { TASK_CATEGORY, TaskOutputType } from "@/constants";
import {
  useRemoveTaskMutation,
  useSaveMoodTaskMutation,
  useDeleteImageMutation,
} from "../../../../services/api";
import { useAppSelector } from "../../../../store/withTypes";
import { useImage } from "../../../../hooks/useImage";
import { ImageData, MoodTaskData, TextImageData } from "@/types";
import { resolveErrorMessage } from "@/utils";
import { useUnsavedChangesBlocker } from "../../../../hooks/useUnsavedChangesBlocker";

function imageWithUri(image: ImageData | null | undefined) {
  if (!image?.uri) {
    return null;
  }
  return image;
}

interface UseMoodTaskProps {
  data: MoodTaskData | null;
  day: string;
  taskOutputType: TaskOutputType;
}

export const useMoodTask = ({
  data,
  day,
  taskOutputType,
}: UseMoodTaskProps) => {
  const { t } = useTranslation();
  const [saveMoodTask] = useSaveMoodTaskMutation();
  const [removeTask] = useRemoveTaskMutation();
  const [deleteImage] = useDeleteImageMutation();
  const { selectedYear } = useAppSelector((state) => state.app);

  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState("");

  const { saveImage, setImage, image, isLoading, setIsLoading } = useImage();
  const dayMoodData = data ? data[day] : null;
  const needsText =
    taskOutputType === TaskOutputType.Text ||
    taskOutputType === TaskOutputType.TextPhoto;
  const needsImage =
    taskOutputType === TaskOutputType.Image ||
    taskOutputType === TaskOutputType.TextPhoto;
  const savedImage = needsImage ? imageWithUri(dayMoodData?.image) : null;

  useEffect(() => {
    const hasSavedContent = Boolean(dayMoodData?.text?.trim() || savedImage);

    if (hasSavedContent) {
      setIsEditing(false);
    } else {
      setIsEditing(true);
    }

    setText(dayMoodData?.text?.trim() ?? "");
    setImage(savedImage);
  }, [dayMoodData, savedImage, setImage]);

  const handleTaskRemove = useCallback(async () => {
    Alert.alert(t("common.delete"), t("messages.confirmDeleteTask"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: async () => {
          try {
            await removeTask({
              category: TASK_CATEGORY.MOOD,
              context: "",
              day,
              year: selectedYear,
            }).unwrap();

            const photo = imageWithUri(image);
            if (photo) {
              await deleteImage({ image: photo, year: selectedYear }).unwrap();
            }

            setText("");
            setImage(null);
          } catch (error) {
            const message =
              resolveErrorMessage(error) ??
              t("errors.generic", "An error occurred");

            Alert.alert(t("common.error"), message);
          }
        },
      },
    ]);
  }, [removeTask, deleteImage, day, image, setImage, t, selectedYear]);

  const handleTextChange = useCallback((newText: string) => {
    setText(newText);
  }, []);

  const handleEdit = useCallback(() => {
    setIsEditing(true);
  }, []);

  const handleCancel = useCallback(() => {
    setText(dayMoodData?.text?.trim() ?? "");

    setImage(savedImage);
    setIsEditing(!dayMoodData?.text?.trim() && !savedImage);
  }, [dayMoodData, savedImage, setImage]);

  const unsavedChanges = Boolean(isEditing && (text || image));

  useUnsavedChangesBlocker(unsavedChanges);

  const isEditable = needsText || needsImage;

  const handleSubmit = useCallback(async () => {
    if (needsText && !text.trim()) {
      Alert.alert(t("common.error"), t("errors.emptyText"));
      return;
    }

    const currentImage = needsImage ? imageWithUri(image) : null;

    if (needsImage && !currentImage) {
      Alert.alert(t("common.error"), t("errors.emptyImage"));
      return;
    }

    if (needsText && needsImage && !text.trim() && !currentImage) {
      Alert.alert(t("common.error"), t("errors.emptyTextAndImage"));
      return;
    }

    const id = dayMoodData?.id ?? uuid.v4().toString();
    const imageToStore = needsImage ? currentImage : null;

    let updatedData: TextImageData = {
      id,
      text: text.trim(),
      image: imageToStore,
    };

    try {
      if (imageToStore && imageToStore.uri !== savedImage?.uri) {
        const uri = await saveImage();
        if (!uri) {
          Alert.alert(t("common.error"), t("errors.generic"));
          return;
        }
        updatedData = {
          ...updatedData,
          image: { ...imageToStore, uri },
        };
      }

      await saveMoodTask({
        category: TASK_CATEGORY.MOOD,
        data: updatedData,
        day,
        year: selectedYear,
      }).unwrap();

      setIsEditing(false);

      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (error) {
        console.log("Haptics not available");
      }
    } catch (error) {
      const message =
        resolveErrorMessage(error) ?? t("errors.generic", "An error occurred");

      Alert.alert(t("common.error"), message);
    }
  }, [
    needsImage,
    needsText,
    text,
    image,
    dayMoodData,
    savedImage,
    saveImage,
    saveMoodTask,
    day,
    t,
    selectedYear,
  ]);

  return {
    isEditing,
    text,
    image,
    isLoading,
    setIsLoading,
    setImage,
    handleTaskRemove,
    handleTextChange,
    handleEdit,
    handleCancel,
    handleSubmit,
    isEditable,
  };
};
