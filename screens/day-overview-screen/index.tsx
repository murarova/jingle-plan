import { Box } from "@/ui/box";
import {
  useLayoutEffect,
  useState,
  useEffect,
  useRef,
  memo,
  useCallback,
} from "react";
import { TasksList } from "../../components/tasks/tasks-list";
import { useTranslation } from "react-i18next";
import moment from "moment";
import { CompletedTaskModal } from "../../components/modals/completed-task-modal";
import usePrevious from "../../hooks/usePrevious";
import { StackScreenProps } from "@react-navigation/stack";
import isNil from "lodash/isNil";
import { useDayTasks } from "./hooks/useDayTasks";
import { HomeStackParamList } from "../home-screen";
import { ProgressBar, EmptyState } from "../../components/common";
import { colors } from "@/constants/colors";
import { useAppSelector } from "@/store/withTypes";
import { trackDayCompleted, trackDayOpened } from "@/services/analytics";

type Props = StackScreenProps<HomeStackParamList, "DayOverview">;

const DayOverviewScreen: React.FC<Props> = memo(({ route, navigation }) => {
  const { t } = useTranslation();
  const currentDay = route.params.currentDay;
  const { dayTasks, total, refresh, error, userData, isLoading } =
    useDayTasks(currentDay);
  const openedDayRef = useRef<string | null>(null);

  const userUid = useAppSelector((state) => state.auth.userUid);
  const previousProgress = usePrevious(total);
  const [showCompletedModal, setShowCompletedModal] = useState(false);

  const handleRetry = useCallback(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!isNil(previousProgress) && previousProgress < 100 && total === 100) {
      setShowCompletedModal(true);
      void trackDayCompleted(currentDay, userUid);
    }
  }, [total, previousProgress, currentDay, userUid]);

  useEffect(() => {
    if (isLoading || !dayTasks || openedDayRef.current === currentDay) return;
    openedDayRef.current = currentDay;
    trackDayOpened(currentDay, total);
  }, [isLoading, dayTasks, currentDay, total]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: moment(currentDay).format("DD.MM.YYYY"),
      headerStyle: { backgroundColor: colors.ivoryPage },
      headerShadowVisible: false,
      cardStyle: { backgroundColor: colors.ivoryPage },
    });
  }, [currentDay, navigation]);

  if (error) {
    return (
      <Box className="flex-1">
        <Box className="flex-1">
          <EmptyState message={t("common.error")} onRetry={handleRetry} />
        </Box>
      </Box>
    );
  }

  return (
    <Box className="flex-1">
      <Box className="flex-1 gap-5 px-4 pt-5">
        {dayTasks ? (
          <>
            <TasksList
              {...dayTasks.config}
              currentDay={currentDay}
              userData={userData}
              header={<ProgressBar total={total} t={t} />}
            />
          </>
        ) : (
          <EmptyState message={t("common.empty")} />
        )}
        {showCompletedModal && (
          <CompletedTaskModal setShowModal={setShowCompletedModal} />
        )}
      </Box>
    </Box>
  );
});

DayOverviewScreen.displayName = "DayOverviewScreen";

export default DayOverviewScreen;
