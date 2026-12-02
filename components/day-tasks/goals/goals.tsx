import { Box } from "@/ui/box";
import { memo, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GoalsData } from "@/types";
import { useGoals } from "./hooks/useGoals";
import { GoalsForm } from "./goals-form";
import { GoalsView } from "./goals-view";

interface GoalsProps {
  context: string;
  data: GoalsData | null;
}

export const Goals = memo(({ context, data }: GoalsProps) => {
  const { t } = useTranslation();
  const {
    isEditing,
    text,
    handleSubmit,
    handleRemove,
    handleEdit,
    handleCancel,
    handleTextChange,
  } = useGoals({ context, data });
  const [autoFocusText, setAutoFocusText] = useState(false);

  const placeholderText = useMemo(
    () => t("screens.tasksOfTheDay.textareaPlaceholder"),
    [t]
  );

  const submitButtonText = useMemo(
    () => t("screens.tasksOfTheDay.submitBtnText"),
    [t]
  );

  const emptyText = useMemo(() => t("common.empty"), [t]);

  return (
    <Box className="w-full">
      {isEditing ? (
        <GoalsForm
          text={text}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          onTextChange={handleTextChange}
          placeholderText={placeholderText}
          submitButtonText={submitButtonText}
          autoFocus={autoFocusText}
        />
      ) : (
        <GoalsView
          text={text}
          emptyText={emptyText}
          onEdit={() => {
            setAutoFocusText(true);
            handleEdit();
          }}
          onDelete={handleRemove}
        />
      )}
    </Box>
  );
});

Goals.displayName = "Goals";
