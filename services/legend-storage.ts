import AsyncStorage from "@react-native-async-storage/async-storage";

const legendDismissedKey = (uid: string) => `@calendar_legend_dismissed:${uid}`;

export const isLegendDismissed = async (uid: string): Promise<boolean> => {
  try {
    return (await AsyncStorage.getItem(legendDismissedKey(uid))) === "true";
  } catch (error) {
    console.error("Error reading legend state from storage:", error);
    return true;
  }
};

export const markLegendDismissed = async (uid: string) => {
  try {
    await AsyncStorage.setItem(legendDismissedKey(uid), "true");
  } catch (error) {
    console.error("Error saving legend state to storage:", error);
  }
};
