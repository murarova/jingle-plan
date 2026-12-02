import { Box } from "@/ui/box";
import { memo, useState } from "react";
import { MonthPhotoData } from "@/types";
import { MonthPhotoForm } from "./month-photo-form";
import { MonthPhotoView } from "./month-photo-view";
import { useMonthPhoto } from "./hooks/useMonthPhoto";

interface MonthPhotoProps {
  context: string;
  data: MonthPhotoData | null;
}

export const MonthPhoto = memo(({ context, data }: MonthPhotoProps) => {
  const {
    isEditing,
    text,
    image,
    isLoading,
    setIsLoading,
    setImage,
    handleTaskRemove,
    handleTaskSubmit,
    handleEdit,
    handleCancel,
    handleTextChange,
  } = useMonthPhoto({ context, data });
  const [autoFocusText, setAutoFocusText] = useState(false);

  return (
    <Box>
      {isEditing ? (
        <MonthPhotoForm
          text={text}
          image={image}
          isImageLoading={isLoading}
          onTextChange={handleTextChange}
          autoFocus={autoFocusText}
          onImageChange={setImage}
          onSubmit={handleTaskSubmit}
          onCancel={handleCancel}
          setImageLoading={setIsLoading}
        />
      ) : (
        <MonthPhotoView
          image={image}
          text={text}
          isLoading={isLoading}
          onEdit={() => {
            setAutoFocusText(true);
            handleEdit();
          }}
          onDelete={handleTaskRemove}
          setIsImageLoading={setIsLoading}
        />
      )}
    </Box>
  );
});

MonthPhoto.displayName = "MonthPhoto";
