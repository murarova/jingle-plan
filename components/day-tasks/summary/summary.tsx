import { useState } from "react";
import { Box } from "@/ui/box";
import { SummaryContextData } from "@/types";
import { useSummary } from "./hooks/useSummary";
import { SummaryForm } from "./summary-form";
import { SummaryView } from "./summary-view";

interface SummaryProps {
  context: string;
  data: SummaryContextData | null;
}

export function Summary({ context, data }: SummaryProps) {
  const {
    isEditing,
    text,
    rate,
    handleTextChange,
    handleRateChange,
    handleEdit,
    handleCancel,
    handleSubmit,
    handleTaskRemove,
  } = useSummary({ context, data });
  const [autoFocusText, setAutoFocusText] = useState(false);

  return (
    <Box>
      {isEditing ? (
        <SummaryForm
          text={text}
          rate={rate}
          onTextChange={handleTextChange}
          onRateChange={handleRateChange}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          autoFocus={autoFocusText}
        />
      ) : (
        <SummaryView
          text={text}
          rate={rate}
          onEdit={() => {
            setAutoFocusText(true);
            handleEdit();
          }}
          onDelete={handleTaskRemove}
        />
      )}
    </Box>
  );
}

Summary.displayName = "Summary";
