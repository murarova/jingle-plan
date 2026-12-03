import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type BlurEvent,
  type FocusEvent,
  type LayoutChangeEvent,
  type TextInputContentSizeChangeEvent,
  type TextInputSelectionChangeEvent,
  type StyleProp,
  type TextInputInstance,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { Maximize2 } from "lucide-react-native";
import { colors } from "@/constants/colors";
import { ExpandedTextarea, type TextSelection } from "./expanded-textarea";
import { textareaText } from "./styles";

const FOCUS_BORDER = "#737373";
const AUTO_FOCUS_DELAY = 50;
const MAX_HEIGHT_RATIO = 0.4;

type Props = Omit<TextInputProps, "multiline" | "style"> & {
  minHeight?: number;
  /** Height after which the field stops growing and scrolls internally. Defaults to 40% of the window height. */
  maxHeight?: number;
  style?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  expandable?: boolean;
  scrollable?: boolean;
};

export const AutoGrowingTextarea = memo(
  forwardRef<TextInputInstance, Props>(
    (
      {
        style,
        containerStyle,
        minHeight = 176,
        maxHeight: maxHeightProp,
        expandable = true,
        scrollable = false,
        autoFocus = false,
        value,
        defaultValue,
        onBlur,
        onChangeText,
        onFocus,
        onLayout,
        onContentSizeChange,
        onSelectionChange,
        placeholderTextColor = colors.secondaryText,
        ...rest
      },
      ref,
    ) => {
      const [innerText, setInnerText] = useState(defaultValue ?? "");
      const [isFocused, setIsFocused] = useState(false);
      const [isExpanded, setIsExpanded] = useState(false);
      const [cursor, setCursor] = useState<TextSelection | null>(null);
      const [isCapped, setIsCapped] = useState(false);
      const { height: windowHeight } = useWindowDimensions();
      const maxHeight = Math.max(
        maxHeightProp ?? windowHeight * MAX_HEIGHT_RATIO,
        minHeight,
      );
      const inputRef = useRef<TextInputInstance | null>(null);
      const autoFocusPendingRef = useRef(autoFocus);
      const autoFocusTimerRef = useRef<
        ReturnType<typeof setTimeout> | undefined
      >(undefined);
      const restoreTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined,
      );
      const cursorRef = useRef<TextSelection | null>(null);
      cursorRef.current = cursor;
      const text = value ?? innerText;

      const setInputRef = useCallback(
        (node: TextInputInstance | null) => {
          inputRef.current = node;
          if (typeof ref === "function") {
            ref(node);
          } else if (ref) {
            ref.current = node;
          }
        },
        [ref],
      );

      useEffect(
        () => () => {
          clearTimeout(autoFocusTimerRef.current);
          clearTimeout(restoreTimerRef.current);
        },
        [],
      );

      const focusAtCursor = useCallback(() => {
        inputRef.current?.focus();
      }, []);

      const handleChangeText = useCallback(
        (next: string) => {
          setInnerText(next);
          onChangeText?.(next);
        },
        [onChangeText],
      );

      const handleFocus = useCallback(
        (event: FocusEvent) => {
          setIsFocused(true);
          onFocus?.(event);
        },
        [onFocus],
      );

      const handleSelectionChange = useCallback(
        (event: TextInputSelectionChangeEvent) => {
          onSelectionChange?.(event);
          const saved = cursorRef.current;
          if (!saved) {
            return;
          }
          const next = event.nativeEvent.selection;
          if (next.start !== saved.start || next.end !== saved.end) {
            setCursor(null);
          }
        },
        [onSelectionChange],
      );

      const handleContentSizeChange = useCallback(
        (event: TextInputContentSizeChangeEvent) => {
          onContentSizeChange?.(event);
          setIsCapped(event.nativeEvent.contentSize.height > maxHeight);
        },
        [maxHeight, onContentSizeChange],
      );

      const handleBlur = useCallback(
        (event: BlurEvent) => {
          setIsFocused(false);
          onBlur?.(event);
        },
        [onBlur],
      );

      const handleLayout = useCallback(
        (event: LayoutChangeEvent) => {
          onLayout?.(event);
          if (
            !autoFocusPendingRef.current ||
            event.nativeEvent.layout.height <= 0
          ) {
            return;
          }
          autoFocusPendingRef.current = false;
          autoFocusTimerRef.current = setTimeout(
            () => inputRef.current?.focus(),
            AUTO_FOCUS_DELAY,
          );
        },
        [onLayout],
      );

      const openExpanded = useCallback(() => setIsExpanded(true), []);

      const closeExpanded = useCallback(
        (selection: TextSelection) => {
          const end = Math.min(selection.end, text.length);
          setCursor({ start: Math.min(selection.start, end), end });
          setIsExpanded(false);
          if (Platform.OS !== "ios") {
            clearTimeout(restoreTimerRef.current);
            restoreTimerRef.current = setTimeout(focusAtCursor, 300);
          }
        },
        [focusAtCursor, text],
      );

      const inputStyle = [styles.input, expandable && styles.inputWithIcon];

      return (
        <View style={[styles.container, containerStyle]}>
          <View style={[styles.wrapper, isFocused && styles.wrapperFocused]}>
            {scrollable ? null : (
              <Text
                accessible={false}
                importantForAccessibility="no"
                style={[inputStyle, styles.mirror, { minHeight, maxHeight }]}
              >
                {`${text}\u200b`}
              </Text>
            )}
            <TextInput
              {...rest}
              ref={setInputRef}
              value={text}
              onChangeText={handleChangeText}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onLayout={handleLayout}
              onContentSizeChange={handleContentSizeChange}
              onSelectionChange={handleSelectionChange}
              selection={cursor ?? undefined}
              placeholderTextColor={placeholderTextColor}
              multiline
              scrollEnabled={scrollable || isCapped}
              style={
                scrollable
                  ? [inputStyle, style, { height: minHeight }]
                  : [inputStyle, styles.overlay, style]
              }
              underlineColorAndroid="transparent"
              textAlignVertical="top"
            />
            {expandable ? (
              <Pressable
                onPressIn={openExpanded}
                onPress={openExpanded}
                style={styles.expandButton}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Expand textarea"
              >
                <Maximize2 size={18} color={colors.secondaryText} />
              </Pressable>
            ) : null}
          </View>

          {expandable ? (
            <ExpandedTextarea
              {...rest}
              visible={isExpanded}
              initialText={text}
              onChangeText={handleChangeText}
              onLayout={onLayout}
              placeholderTextColor={placeholderTextColor}
              onClose={closeExpanded}
              onDismissed={focusAtCursor}
            />
          ) : null}
        </View>
      );
    },
  ),
);

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  wrapper: {
    position: "relative",
    width: "100%",
    overflow: "hidden",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.ivoryLine,
    backgroundColor: colors.ivoryCard,
  },
  wrapperFocused: {
    borderColor: FOCUS_BORDER,
  },
  input: {
    ...textareaText,
    paddingVertical: 14,
    backgroundColor: "transparent",
  },
  inputWithIcon: {
    paddingRight: 40,
  },
  mirror: {
    opacity: 0,
  },
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  expandButton: {
    position: "absolute",
    top: 14,
    right: 16,
    zIndex: 1,
    padding: 4,
  },
});

AutoGrowingTextarea.displayName = "AutoGrowingTextarea";
