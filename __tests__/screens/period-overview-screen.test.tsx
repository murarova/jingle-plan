import React from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import PeriodOverviewScreen from "../../screens/period-overview-screen";
import { renderWithProviders } from "../utils/render";
import { loggedInPreloadedState } from "../utils/day-task-helpers";
import { mockNavigate, resetNavigationMocks } from "../mocks/navigation";
import { SCREENS, YEARS } from "@/constants";

const currentYear = YEARS[YEARS.length - 1];
const currentSeasonState = {
  ...loggedInPreloadedState,
  app: {
    ...loggedInPreloadedState.app!,
    selectedYear: currentYear,
  },
};

jest.mock("@react-navigation/native", () =>
  require("../mocks/navigation").mockNavigationModule()
);

const mockRefresh = jest.fn();
const mockGetDayConfig = jest.fn();
const mockUseCalendarDayManager = jest.fn(() => ({
  refresh: mockRefresh,
  isLoading: false,
  getDayConfig: mockGetDayConfig,
  isAdmin: false,
}));

jest.mock("../../hooks/useCalendarDayManager", () => ({
  useCalendarDayManager: () => mockUseCalendarDayManager(),
}));

jest.mock("../../hooks/useCurrentDate", () => ({
  useCurrentDate: () => ["2025-12-15", jest.fn()],
}));

jest.mock("../../components/calendar/calendar", () => ({
  Calendar: ({
    pressHandler,
  }: {
    pressHandler: (date: string) => void;
  }) => {
    const { Pressable, Text } = require("react-native");
    return (
      <Pressable
        testID="calendar-press"
        onPress={() => pressHandler("2025-12-01")}
      >
        <Text>CalendarMock</Text>
      </Pressable>
    );
  },
}));

const mockUseIAP = jest.fn(() => ({
  isSubscriber: false,
  isSubscriptionResolved: true,
}));

jest.mock("../../hooks/useIAP", () => ({
  useIAP: () => mockUseIAP(),
}));

describe("PeriodOverviewScreen", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    resetNavigationMocks();
    mockRefresh.mockClear();
    mockUseCalendarDayManager.mockReturnValue({
      refresh: mockRefresh,
      isLoading: false,
      getDayConfig: mockGetDayConfig,
      isAdmin: false,
    });
    mockUseIAP.mockReturnValue({
      isSubscriber: false,
      isSubscriptionResolved: true,
    });
  });

  it("renders the calendar", () => {
    renderWithProviders(<PeriodOverviewScreen />, {
      preloadedState: currentSeasonState,
    });
    expect(screen.getByText("CalendarMock")).toBeTruthy();
  });

  it("navigates to the day overview when a calendar day is pressed", () => {
    renderWithProviders(<PeriodOverviewScreen />, {
      preloadedState: currentSeasonState,
    });
    fireEvent.press(screen.getByTestId("calendar-press"));
    expect(mockNavigate).toHaveBeenCalledWith("DayOverview", {
      currentDay: "2025-12-01",
    });
  });

  it("shows the paywall banner for non-subscribers on the current year", () => {
    renderWithProviders(<PeriodOverviewScreen />, {
      preloadedState: currentSeasonState,
    });
    expect(screen.getByText("Відкрий усі дні з Jingle Plan+")).toBeTruthy();
    expect(screen.getByText("Оформити підписку")).toBeTruthy();
    expect(
      screen.queryByText("Жодне завдання ще не виконано. Все попереду!")
    ).toBeNull();
  });

  it("hides the paywall banner on a previous year", async () => {
    renderWithProviders(<PeriodOverviewScreen />, {
      preloadedState: {
        ...loggedInPreloadedState,
        app: {
          ...loggedInPreloadedState.app!,
          selectedYear: YEARS[0],
        },
      },
    });
    expect(screen.queryByText("Відкрий усі дні з Jingle Plan+")).toBeNull();
    expect(
      await screen.findByText("Жодне завдання ще не виконано. Все попереду!")
    ).toBeTruthy();
  });

  it("hides the paywall banner for subscribers", async () => {
    mockUseIAP.mockReturnValue({
      isSubscriber: true,
      isSubscriptionResolved: true,
    });

    renderWithProviders(<PeriodOverviewScreen />, {
      preloadedState: currentSeasonState,
    });
    expect(screen.queryByText("Відкрий усі дні з Jingle Plan+")).toBeNull();
    expect(
      await screen.findByText("Жодне завдання ще не виконано. Все попереду!")
    ).toBeTruthy();
    expect(
      screen.getByText("Одне з двох завдань виконано. Так тримати!")
    ).toBeTruthy();
    expect(screen.getByText("Обидва завдання виконані. Можна їсти мандаринки!")).toBeTruthy();
  });

  it("shows the legend title and keeps the legend hidden once it is closed", async () => {
    mockUseIAP.mockReturnValue({
      isSubscriber: true,
      isSubscriptionResolved: true,
    });
    const storageKey = "@calendar_legend_dismissed:test-uid";

    const first = renderWithProviders(<PeriodOverviewScreen />, {
      preloadedState: currentSeasonState,
    });
    expect(await screen.findByText("Що означають кола?")).toBeTruthy();

    fireEvent.press(screen.getByLabelText("Закрити"));
    expect(screen.queryByText("Що означають кола?")).toBeNull();
    await waitFor(async () =>
      expect(await AsyncStorage.getItem(storageKey)).toBe("true")
    );

    first.unmount();
    renderWithProviders(<PeriodOverviewScreen />, {
      preloadedState: currentSeasonState,
    });
    expect(screen.getByText("CalendarMock")).toBeTruthy();
    await waitFor(() =>
      expect(screen.queryByText("Що означають кола?")).toBeNull()
    );
  });

  it("navigates to the paywall screen from the banner", () => {
    renderWithProviders(<PeriodOverviewScreen />, {
      preloadedState: currentSeasonState,
    });
    fireEvent.press(screen.getByText("Оформити підписку"));
    expect(mockNavigate).toHaveBeenCalledWith(SCREENS.PAYWALL, {
      placement: "locked_calendar_card",
    });
  });

  it("does not render the calendar until requests finish", () => {
    mockUseCalendarDayManager.mockReturnValue({
      refresh: mockRefresh,
      isLoading: true,
      getDayConfig: mockGetDayConfig,
      isAdmin: false,
    });

    renderWithProviders(<PeriodOverviewScreen />, {
      preloadedState: currentSeasonState,
    });

    expect(screen.queryByText("CalendarMock")).toBeNull();
  });

  it("does not render the calendar until subscription status is resolved", () => {
    mockUseIAP.mockReturnValue({
      isSubscriber: false,
      isSubscriptionResolved: false,
    });

    renderWithProviders(<PeriodOverviewScreen />, {
      preloadedState: currentSeasonState,
    });

    expect(screen.queryByText("CalendarMock")).toBeNull();
  });
});
