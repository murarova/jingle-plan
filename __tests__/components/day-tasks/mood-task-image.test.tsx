import React from "react";
import { Alert } from "react-native";
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as ExpoImagePicker from "expo-image-picker";
import { MoodTask } from "../../../components/day-tasks/mood/mood-task";
import { renderWithProviders } from "../../utils/render";
import { loggedInPreloadedState } from "../../utils/day-task-helpers";
import {
  mockSaveMoodTaskMutation,
  mockRemoveTaskMutation,
  mockDeleteImageMutation,
  mockSaveImageMutation,
  saveMoodTaskTrigger,
  saveImageTrigger,
  resetApiHookMocks,
} from "../../mocks/api-hooks";
import { TASK_CATEGORY, TaskOutputType } from "@/constants";
import type { MoodTaskData } from "@/types";

const DOWNLOAD_URL = "https://example.com/downloaded.jpg";

const mockGetImageUrlTrigger = jest.fn((_args: { id: string; year: string }) => ({
  unwrap: () => Promise.resolve(DOWNLOAD_URL),
}));

// The real useImage hook is used here on purpose: only the network layer and
// the native picker are mocked, so the image id/uri flow is actually exercised.
jest.mock("../../../services/api", () => ({
  ...jest.requireActual("../../../services/api"),
  useSaveMoodTaskMutation: () => mockSaveMoodTaskMutation(),
  useRemoveTaskMutation: () => mockRemoveTaskMutation(),
  useDeleteImageMutation: () => mockDeleteImageMutation(),
  useSaveImageMutation: () => mockSaveImageMutation(),
  useLazyGetImageUrlQuery: () => [mockGetImageUrlTrigger, { isLoading: false }],
}));

jest.mock("../../../hooks/useUnsavedChangesBlocker", () => ({
  useUnsavedChangesBlocker: jest.fn(),
}));

jest.mock("expo-image-picker", () => ({
  MediaTypeOptions: { Images: "Images" },
  launchImageLibraryAsync: jest.fn(() =>
    Promise.resolve({
      canceled: false,
      assets: [{ uri: "file://picked.jpg", width: 100, height: 80 }],
    }),
  ),
}));

jest.mock("../../../utils/resize-image", () => ({
  resizeImageForUpload: jest.fn(
    async (source: { uri: string; width: number; height: number }) => source,
  ),
}));

const DAY = "01";
const YEAR = "2025";
const TEXTAREA_PLACEHOLDER = "Напишить щось тут";

describe("MoodTask with a photo", () => {
  let alertSpy: jest.SpyInstance;

  beforeEach(() => {
    resetApiHookMocks();
    mockGetImageUrlTrigger.mockClear();
    alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  });

  afterEach(() => {
    alertSpy.mockRestore();
  });

  it("uploads a newly picked photo and saves the task with the same image id", async () => {
    renderWithProviders(
      <MoodTask
        data={null}
        day={DAY}
        taskOutputType={TaskOutputType.TextPhoto}
      />,
      { preloadedState: loggedInPreloadedState },
    );

    fireEvent.changeText(
      screen.getByPlaceholderText(TEXTAREA_PLACEHOLDER),
      "Feeling calm",
    );
    fireEvent.press(screen.getByText("Додати фото"));
    await waitFor(() =>
      expect(ExpoImagePicker.launchImageLibraryAsync).toHaveBeenCalled(),
    );
    await waitFor(() =>
      expect(screen.queryByText("Додати фото")).toBeNull(),
    );

    fireEvent.press(screen.getByText("Зберегти"));

    await waitFor(() => expect(saveMoodTaskTrigger).toHaveBeenCalled());

    expect(saveImageTrigger).toHaveBeenCalledTimes(1);
    const [uploadArgs] = (saveImageTrigger.mock.calls[0] as unknown) as [
      { image: { id: string; uri: string }; year: string },
    ];
    expect(uploadArgs.year).toBe(YEAR);
    expect(uploadArgs.image).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        uri: "file://picked.jpg",
      }),
    );

    expect(mockGetImageUrlTrigger).toHaveBeenCalledWith({
      id: uploadArgs.image.id,
      year: YEAR,
    });

    expect(saveMoodTaskTrigger).toHaveBeenCalledWith(
      expect.objectContaining({
        category: TASK_CATEGORY.MOOD,
        day: DAY,
        year: YEAR,
        data: expect.objectContaining({
          text: "Feeling calm",
          image: expect.objectContaining({
            id: uploadArgs.image.id,
            uri: DOWNLOAD_URL,
          }),
        }),
      }),
    );
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it("does not re-upload an already saved photo when only the text changes", async () => {
    const data: MoodTaskData = {
      [DAY]: {
        id: "mood-1",
        text: "Old note",
        image: { id: "img-1", uri: "https://example.com/img-1.jpg" },
      },
    };

    renderWithProviders(
      <MoodTask
        data={data}
        day={DAY}
        taskOutputType={TaskOutputType.TextPhoto}
      />,
      { preloadedState: loggedInPreloadedState },
    );

    fireEvent.press(screen.getByLabelText("Редагувати"));
    fireEvent.changeText(
      screen.getByPlaceholderText(TEXTAREA_PLACEHOLDER),
      "New note",
    );
    fireEvent.press(screen.getByText("Зберегти"));

    await waitFor(() => expect(saveMoodTaskTrigger).toHaveBeenCalled());

    expect(saveImageTrigger).not.toHaveBeenCalled();
    expect(mockGetImageUrlTrigger).not.toHaveBeenCalled();
    expect(saveMoodTaskTrigger).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          id: "mood-1",
          text: "New note",
          image: { id: "img-1", uri: "https://example.com/img-1.jpg" },
        }),
      }),
    );
    expect(alertSpy).not.toHaveBeenCalled();
  });
});
