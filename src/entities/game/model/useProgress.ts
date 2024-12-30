import { useLocalStorage } from "@vueuse/core";
import dayjs from "dayjs";
import { computed } from "vue";

const LEVEL_UP_WINS = 20;
const DEFAULT_OPTIONS = {
  fieldSize: 5,
  fliesCount: 1,
  trapsCount: 0,
  allowDiagonalMoves: false,
  allowFliesCollisions: false,
};

export default () => {
  const games = useLocalStorage("games", 0);
  const winsRecord = useLocalStorage("winsRecord", 0);

  const dateRegister = useLocalStorage(
    "dateStart",
    dayjs().format("YYYY-MM-DD")
  );
  const _lastPlayed = useLocalStorage(
    "lastPlayed",
    dayjs().format("YYYY-MM-DD")
  );

  // Сколько дней сыграно хотя бы одна игра
  const daysPlayed = computed(() => {
    const startDate = dayjs(dateRegister.value);
    const today = dayjs();
    const daysDifference = today.diff(startDate, "day");
    return Math.min(daysDifference + 1, games.value > 0 ? daysDifference : 0);
  });

  // Максимальный рекорд дней подряд, когда была хотя бы одна игра
  const daysRecord = useLocalStorage("daysRecord", 0);

  const level = useLocalStorage("level", 0);
  const selectedLevel = useLocalStorage("selectedLevel", 0);

  const recomendedOptions = computed(() => {
    const currentLevel = level.value;

    // Параметры зависят от текущего уровня
    const options = { ...DEFAULT_OPTIONS };

    if (currentLevel >= 1) options.allowDiagonalMoves = true;
    if (currentLevel >= 2) options.fieldSize = 6;
    if (currentLevel >= 3) options.fieldSize = 7;
    if (currentLevel >= 4) options.fieldSize = 8;
    if (currentLevel >= 5) options.fieldSize = 9;
    if (currentLevel >= 6) options.fieldSize = 10;
    if (currentLevel >= 7) {
      options.fliesCount = 2;
      options.allowDiagonalMoves = false;
    }
    if (currentLevel >= 8) options.allowDiagonalMoves = true;
    if (currentLevel >= 9) {
      options.trapsCount = 1;
      options.allowDiagonalMoves = false;
    }
    if (currentLevel >= 10) options.allowDiagonalMoves = true;
    if (currentLevel >= 11) {
      options.trapsCount = 2;
      options.allowDiagonalMoves = false;
    }

    return options;
  });

  const addWin = () => {
    games.value++;
    winsRecord.value++;
    const today = dayjs().format("YYYY-MM-DD");

    if (_lastPlayed.value !== today) {
      _lastPlayed.value = today;

      // Увеличить дни подряд, если день был записан как новый
      if (
        dayjs(_lastPlayed.value).diff(dayjs().subtract(1, "day"), "day") === 1
      ) {
        daysRecord.value++;
      } else {
        daysRecord.value = 1;
      }
    }

    // Уровень апа каждый n игр
    if (winsRecord.value && winsRecord.value % LEVEL_UP_WINS === 0) {
      level.value++;
    }
  };

  const addLose = () => {
    games.value++;
    winsRecord.value = 0;

    const today = dayjs().format("YYYY-MM-DD");

    if (_lastPlayed.value !== today) {
      _lastPlayed.value = today;
      daysRecord.value = 1;
    }
  };

  return {
    games,
    winsRecord,
    dateRegister,
    daysPlayed,
    daysRecord,
    recomendedOptions,
    addWin,
    addLose,
    level,
    selectedLevel,
    _lastPlayed, // for tests
  };
};
