import { useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
  type TextInputSelectionChangeEvent,
} from "react-native";
import { Minimize2 } from "lucide-react-native";
import {
  SafeAreaInsetsContext,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "@/ui/keyboard-avoiding-view";
import { colors } from "@/constants/colors";
import { textareaText } from "./styles";

const FALLBACK_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };
const FOCUS_RETRY_DELAYS = [0, 100, 350];

export type TextSelection = { start: number; end: number };

type Props = Omit<TextInputProps, "multiline" | "style"> & {
  visible: boolean;
  initialText: string;
  onClose: (selection: TextSelection) => void;
  onDismissed: () => void;
};

export function ExpandedTextarea({
  visible,
  initialText,
  onClose,
  onDismissed,
  onSelectionChange,
  ...inputProps
}: Props) {
  const inputRef = useRef<TextInputInstance | null>(null);
  const focusedRef = useRef(false);
  const selectionRef = useRef<TextSelection>({ start: 0, end: 0 });
  const [shown, setShown] = useState(false);
  const insets =
    useContext(SafeAreaInsetsContext) ??
    initialWindowMetrics?.insets ??
    FALLBACK_INSETS;

  useEffect(() => {
    if (!shown) {
      return;
    }
    const timers = FOCUS_RETRY_DELAYS.map((delay) =>
      setTimeout(() => {
        if (!focusedRef.current) {
          inputRef.current?.focus();
        }
      }, delay),
    );
    return () => timers.forEach(clearTimeout);
  }, [shown]);

  const close = useCallback(() => {
    setShown(false);
    onClose(selectionRef.current);
  }, [onClose]);

  const handleSelectionChange = useCallback(
    (event: TextInputSelectionChangeEvent) => {
      selectionRef.current = event.nativeEvent.selection;
      onSelectionChange?.(event);
    },
    [onSelectionChange],
  );

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="fullScreen"
      onRequestClose={close}
      onDismiss={onDismissed}
      onShow={() => {
        focusedRef.current = false;
        const end = initialText.length;
        selectionRef.current = { start: end, end };
        setShown(true);
      }}
    >
      <View
        style={[
          styles.safeArea,
          {
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
            paddingLeft: insets.left,
            paddingRight: insets.right,
          },
        ]}
      >
        <KeyboardAvoidingView style={styles.root} behavior="padding">
          <View style={styles.header}>
            <Pressable
              onPressIn={close}
              onPress={close}
              style={styles.collapseButton}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Collapse textarea"
            >
              <Minimize2 size={20} color={colors.secondaryText} />
            </Pressable>
          </View>
          <TextInput
            {...inputProps}
            ref={inputRef}
            autoFocus
            multiline
            scrollEnabled
            defaultValue={initialText}
            onSelectionChange={handleSelectionChange}
            onFocus={() => {
              focusedRef.current = true;
            }}
            style={styles.input}
            underlineColorAndroid="transparent"
            textAlignVertical="top"
          />
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.ivoryPage,
  },
  root: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 8,
  },
  collapseButton: {
    padding: 8,
  },
  input: {
    ...textareaText,
    flex: 1,
    paddingVertical: 12,
    marginBottom: 16,
  },
});
