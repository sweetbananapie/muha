import { useLocalStorage } from "@vueuse/core";
import dayjs from "dayjs";
import { computed } from "vue";

const LEVEL_UP_WINS = 10;
const MIN_LEVEL = 1;
const MAX_LEVEL = 12;
const STORAGE_PREFFIX = "";

const DEFAULT_OPTIONS = {
  fieldSize: 5,
  fliesCount: 1,
  trapsCount: 0,
  allowDiagonalMoves: false,
  allowFliesCollisions: false,
  fliesSpawnStrategy: "random" as "random" | "center",
};

const useStorage = <T>(key: string, value: T) => {
  return useLocalStorage(`${STORAGE_PREFFIX}${key}`, value);
};

export default () => {
  const games = useStorage("games", 0);
  const winsRecord = useStorage("winsRecord", 0);

  const dateRegister = useStorage("dateStart", dayjs().format("YYYY-MM-DD"));
  const _lastPlayed = useStorage("lastPlayed", dayjs().format("YYYY-MM-DD"));

  // Сколько дней сыграно хотя бы одна игра
  const daysPlayed = computed(() => {
    const startDate = dayjs(dateRegister.value);
    const today = dayjs();
    const daysDifference = today.diff(startDate, "day");
    return Math.min(daysDifference + 1, games.value > 0 ? daysDifference : 0);
  });

  // Максимальный рекорд дней подряд, когда была хотя бы одна игра
  const daysRecord = useStorage("daysRecord", 0);

  const level = useStorage("level", 1);
  const maxAchievedLevel = useStorage("maxAchievedLevel", 1);

  const recomendedOptions = computed(() => {
    const currentLevel = level.value;

    // Параметры зависят от текущего уровня
    const options = { ...DEFAULT_OPTIONS };

    if (currentLevel >= 2) options.allowDiagonalMoves = true;
    if (currentLevel >= 3) options.fieldSize = 6;
    if (currentLevel >= 4) options.fieldSize = 7;
    if (currentLevel >= 5) options.fieldSize = 8;
    if (currentLevel >= 6) options.fieldSize = 9;
    if (currentLevel >= 7) options.fieldSize = 10;
    if (currentLevel >= 8) {
      options.fliesCount = 2;
      options.allowDiagonalMoves = false;
    }
    if (currentLevel >= 9) options.allowDiagonalMoves = true;
    if (currentLevel >= 10) {
      options.trapsCount = 1;
      options.allowDiagonalMoves = false;
    }
    if (currentLevel >= 11) options.allowDiagonalMoves = true;
    if (currentLevel >= 12) {
      options.trapsCount = 2;
      options.allowDiagonalMoves = false;
    }

    // отдельная настройка для fliesSpawnStrategy
    if (options.fieldSize % 2 && options.fliesCount === 1) {
      options.fliesSpawnStrategy = "center";
    }

    return options;
  });

  const syncMaxLevel = () =>
    (maxAchievedLevel.value = Math.max(level.value, maxAchievedLevel.value));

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
    if (
      level.value < MAX_LEVEL &&
      winsRecord.value &&
      winsRecord.value % LEVEL_UP_WINS === 0
    ) {
      level.value++;
      // увеличить максимально достигнутый левел
      syncMaxLevel();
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

  const isMaxLevel = computed(() => level.value >= MAX_LEVEL);
  const canPlayCustomGames = computed(() => games.value > 1);

  const beforeUse = () => {
    syncMaxLevel();
  };

  beforeUse();

  return {
    LEVEL_UP_WINS,
    MIN_LEVEL,
    MAX_LEVEL,
    DEFAULT_OPTIONS,

    games,
    winsRecord,
    dateRegister,
    daysPlayed,
    daysRecord,
    recomendedOptions,
    syncMaxLevel,
    addWin,
    addLose,
    level,
    maxAchievedLevel,
    isMaxLevel,
    canPlayCustomGames,
    // for tests
    _lastPlayed,
  };
};
