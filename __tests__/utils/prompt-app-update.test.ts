import { Alert, Linking, Platform } from "react-native";
import { promptAppUpdateIfNeeded } from "../../utils/prompt-app-update";

jest.mock("expo-constants", () => ({
  __esModule: true,
  default: {
    expoConfig: { version: "1.0.0" },
  },
}));

type AlertButton = { text?: string; onPress?: () => void };

describe("promptAppUpdateIfNeeded", () => {
  const originalOs = Platform.OS;
  const fetchMock = jest.fn();
  const alert = jest.spyOn(Alert, "alert");
  const openURL = jest.spyOn(Linking, "openURL");

  beforeEach(() => {
    fetchMock.mockReset();
    alert.mockReset();
    alert.mockImplementation(() => {});
    openURL.mockReset();
    openURL.mockResolvedValue(undefined as never);
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(() => {
    Object.defineProperty(Platform, "OS", {
      configurable: true,
      get: () => originalOs,
    });
  });

  function press(label: string) {
    const buttons = alert.mock.calls[0]?.[2] as AlertButton[] | undefined;
    buttons?.find((button) => button.text === label)?.onPress?.();
  }

  it("offers the App Store when a newer iOS version is published", async () => {
    Object.defineProperty(Platform, "OS", {
      configurable: true,
      get: () => "ios",
    });
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [
          {
            version: "2.0.0",
            trackViewUrl: "https://apps.apple.com/app/id42",
          },
        ],
      }),
    });

    await promptAppUpdateIfNeeded();

    expect(alert).toHaveBeenCalledWith(
      "Доступне оновлення",
      "З'явилась нова версія застосунку. Оновіть її, якщо хочете користуватися новими можливостями.",
      expect.any(Array),
    );

    press("Оновити");
    expect(openURL).toHaveBeenCalledWith("https://apps.apple.com/app/id42");
  });

  it("offers Google Play when a newer Android version is published", async () => {
    Object.defineProperty(Platform, "OS", {
      configurable: true,
      get: () => "android",
    });
    fetchMock.mockResolvedValue({
      ok: true,
      text: async () => '<html>[[["9.0.0"]]]</html>',
    });

    await promptAppUpdateIfNeeded();

    press("Оновити");
    expect(openURL).toHaveBeenCalledWith(
      "market://details?id=com.murarova.jingleplan",
    );
  });

  it("stays quiet when the installed version is current", async () => {
    Object.defineProperty(Platform, "OS", {
      configurable: true,
      get: () => "ios",
    });
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [
          {
            version: "1.0.0",
            trackViewUrl: "https://apps.apple.com/app/id42",
          },
        ],
      }),
    });

    await promptAppUpdateIfNeeded();

    expect(alert).not.toHaveBeenCalled();
  });

  it("stays quiet when the store cannot be reached", async () => {
    Object.defineProperty(Platform, "OS", {
      configurable: true,
      get: () => "ios",
    });
    fetchMock.mockRejectedValue(new Error("offline"));

    await promptAppUpdateIfNeeded();

    expect(alert).not.toHaveBeenCalled();
  });
});
