import { Divider } from "@/ui/divider";
import { Box } from "@/ui/box";
import { memo, useState } from "react";
import { TaskOutputType } from "@/constants";
import { MoodTaskData } from "@/types";
import { MoodForm } from "./mood-form";
import { MoodView } from "./mood-view";
import { useMoodTask } from "./hooks/useMoodTask";

interface MoodProps {
  data: MoodTaskData | null;
  day: string;
  taskOutputType: TaskOutputType;
}

export const MoodTask = memo(({ data, day, taskOutputType }: MoodProps) => {
  const {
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
  } = useMoodTask({ data, day, taskOutputType });
  const [autoFocusText, setAutoFocusText] = useState(false);

  return (
    <Box>
      {isEditing ? (
        <MoodForm
          text={text}
          taskOutputType={taskOutputType}
          onTextChange={handleTextChange}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          image={image}
          isImageLoading={isLoading}
          setImageLoading={setIsLoading}
          setImage={setImage}
          isEditable={isEditable}
          autoFocus={autoFocusText}
        />
      ) : (
        <MoodView
          text={text}
          image={image}
          isImageLoading={isLoading}
          isEditable={isEditable}
          onEdit={() => {
            setAutoFocusText(true);
            handleEdit();
          }}
          onDelete={handleTaskRemove}
        />
      )}
    </Box>
  );
});

MoodTask.displayName = "MoodTask";
