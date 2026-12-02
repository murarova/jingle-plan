import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

const BOTTOM_OFFSET = 96;

type KeyboardAwareScrollProps = {
  children: ReactNode;
  bottomOffset?: number;
};

export function KeyboardAwareScroll({
  children,
  bottomOffset = BOTTOM_OFFSET,
}: KeyboardAwareScrollProps) {
  return (
    <KeyboardAwareScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      bottomOffset={bottomOffset}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
    >
      {children}
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingBottom: 20,
  },
});
