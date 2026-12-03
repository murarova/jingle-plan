import { Alert, Linking, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import i18n from "@/i18n/i18n";
import {
  ANDROID_APPLICATION_ID,
  openPlayStoreListing,
} from "@/utils/open-play-store";

const IOS_BUNDLE_ID = "com.murarova.adventCalendar";
const PROMPTED_VERSION_KEY = "@app_update_prompted_version";

function isNewerVersion(latest: string, installed: string) {
  const parts = (version: string) =>
    version.split(".").map((part) => parseInt(part, 10) || 0);
  const latestParts = parts(latest);
  const installedParts = parts(installed);
  const length = Math.max(latestParts.length, installedParts.length);

  for (let index = 0; index < length; index += 1) {
    const difference = (latestParts[index] ?? 0) - (installedParts[index] ?? 0);
    if (difference !== 0) {
      return difference > 0;
    }
  }

  return false;
}

async function fetchIosRelease(): Promise<{
  version: string;
  url: string;
} | null> {
  const response = await fetch(
    `https://itunes.apple.com/lookup?bundleId=${IOS_BUNDLE_ID}`,
  );
  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as {
    results?: { version?: string; trackViewUrl?: string }[];
  };
  const app = data.results?.[0];
  if (!app?.version || !app.trackViewUrl) {
    return null;
  }

  return { version: app.version, url: app.trackViewUrl };
}

async function fetchAndroidVersion(): Promise<string | null> {
  const response = await fetch(
    `https://play.google.com/store/apps/details?id=${ANDROID_APPLICATION_ID}&hl=en`,
  );
  if (!response.ok) {
    return null;
  }

  const html = await response.text();
  return html.match(/\[\[\["([\d.]+)"\]\]/)?.[1] ?? null;
}

function showUpdatePrompt(onUpdate: () => void) {
  Alert.alert(i18n.t("appUpdate.title"), i18n.t("appUpdate.message"), [
    { text: i18n.t("appUpdate.later"), style: "cancel" },
    {
      text: i18n.t("appUpdate.button"),
      onPress: onUpdate,
      isPreferred: true,
    },
  ]);
}

export async function promptAppUpdateIfNeeded() {
  const installed = Constants.expoConfig?.version;
  if (!installed || Platform.OS === "web") {
    return;
  }

  try {
    const promptedVersion = await AsyncStorage.getItem(PROMPTED_VERSION_KEY);

    // Show the prompt once per published version: skip if already shown for
    // this version or a newer one.
    const shouldPrompt = (latest: string) =>
      isNewerVersion(latest, installed) &&
      (!promptedVersion || isNewerVersion(latest, promptedVersion));

    const prompt = (latest: string, onUpdate: () => void) => {
      AsyncStorage.setItem(PROMPTED_VERSION_KEY, latest).catch(() => {});
      showUpdatePrompt(onUpdate);
    };

    if (Platform.OS === "ios") {
      const release = await fetchIosRelease();
      if (release && shouldPrompt(release.version)) {
        prompt(release.version, () => {
          Linking.openURL(release.url).catch(() => {});
        });
      }
      return;
    }

    if (Platform.OS === "android") {
      const latest = await fetchAndroidVersion();
      if (latest && shouldPrompt(latest)) {
        prompt(latest, () => {
          openPlayStoreListing().catch(() => {});
        });
      }
    }
  } catch {
    return;
  }
}
