export type Coordinate = { x: number; y: number; ru?: string; en?: string };

type MovementStrategy = "all" | "one" | "one+random";

export interface Fly {
  id: any;
  position: Coordinate;
  isOutside: boolean;
  isInTrap: boolean;
}

export interface Options {
  /** Размер поля (по умолчанию 5x5) */
  fieldSize?: number;

  /** Количество дополнительных ловушек для мух (по умолчанию 0) */
  trapsCount?: number;
  /** Где спавнятся ловушки для мух, по умолчанию random */
  trapsSpawnStrategy?: "random" | "custom";
  /** Если стратегия custom, то эти позиции ловушек для мух используются */
  customTrapsSpawnPositions?: Coordinate[];

  /** Количество мух (по умолчанию 1) */
  fliesCount?: number;
  /** Где спавнятся мухи, по умолчанию random */
  fliesSpawnStrategy?: "center" | "random" | "custom";
  /** Если стратегия custom, то эти позиции мух используются */
  customFliesSpawnPositions?: Coordinate[];
  /** Сколько мух делают ход за одну итерацию */
  movementStrategy?: MovementStrategy;

  /** Можно ли мухам двигаться по диагонали */
  allowDiagonalMoves?: boolean;
  /** Можно ли мухам сталкиваться друг с другом. Предупреждение: этот параметр не влияет на поведение мухи, если она шагает в ловушку или за пределы поля, даже если на координате уже есть муха */
  allowFliesCollisions?: boolean;
}

/**
 * Создает катку, где нет победы. есть определенное поведение объектов, и проверки,
 * опираясь на которые можно самим снаружи решить, победил/проиграл ли юзер
 */
export default class GameEngine {
  private allowFliesCollisions: boolean;
  private movementStrategy: MovementStrategy;
  private allowedFlyMovements: Coordinate[];

  public fieldSize: number;
  public flies: Fly[];
  public traps: Coordinate[];

  constructor(options: Options = {}) {
    this.fieldSize = options.fieldSize ?? 5;
    this.allowFliesCollisions = options.allowFliesCollisions || false;
    this.movementStrategy = options.movementStrategy ?? "all";

    this.allowedFlyMovements = this.initializeAllowedDirections(options);
    this.traps = this.initializeTraps(options);
    this.flies = this.initializeFlies(options);
  }

  private initializeAllowedDirections(options: Options): Coordinate[] {
    const allowedDirections = [
      { x: 0, y: 1, en: "Down", ru: "Вниз" }, //
      { x: 0, y: -1, en: "Up", ru: "Вверх" }, //
      { x: 1, y: 0, en: "Right", ru: "Вправо" }, //
      { x: -1, y: 0, en: "Left", ru: "Влево" }, //
    ];
    if (options.allowDiagonalMoves) {
      allowedDirections.push(
        { x: 1, y: 1, en: "up-right", ru: "Вниз и Вправо" }, // Diagonal
        { x: -1, y: -1, en: "down-left", ru: "Вверх и Влево" }, // Diagonal
        { x: 1, y: -1, en: "down-right", ru: "Вверх и Вправо" }, // Diagonal
        { x: -1, y: 1, en: "up-left", ru: "Вниз и Налево" } // Diagonal )
      );
    }
    return allowedDirections;
  }

  private initializeTraps(options: Options): Coordinate[] {
    const trapsCount = options.trapsCount ?? 1;
    const spawnStrategy = options.trapsSpawnStrategy ?? "random";

    const traps = [];
    for (let i = 0; i < trapsCount; i++) {
      let position: Coordinate;

      if (spawnStrategy === "random") {
        do {
          position = {
            x: Math.floor(Math.random() * this.fieldSize),
            y: Math.floor(Math.random() * this.fieldSize),
          };
        } while (this.isTakenCoordinate(position, traps));
      } else if (
        spawnStrategy === "custom" &&
        options.customTrapsSpawnPositions
      ) {
        position = options.customTrapsSpawnPositions[i];
        const isAlreadyTakenPosition = this.isTakenCoordinate(position, traps);
        if (isAlreadyTakenPosition) {
          throw new Error("Already taken trap position");
        }
      } else {
        throw new Error("Invalid spawn strategy or missing custom positions.");
      }

      traps.push(position);
    }

    return traps;
  }

  private initializeFlies(options: Options): Fly[] {
    const fliesCount = options.fliesCount ?? 1;
    const spawnStrategy = options.fliesSpawnStrategy ?? "random";

    const flies: Fly[] = [];
    for (let i = 0; i < fliesCount; i++) {
      let position: Coordinate;
      let isTakenByTrap = false;
      let isTakenByFly = false;

      if (spawnStrategy === "center") {
        throw new Error("Not available spawn strategy for now. ");
        // TODO: center spawn strategy
      } else if (spawnStrategy === "random") {
        do {
          position = {
            x: Math.floor(Math.random() * this.fieldSize),
            y: Math.floor(Math.random() * this.fieldSize),
          };
          isTakenByTrap = this.isTakenCoordinate(position, this.traps);
          isTakenByFly = this.isTakenCoordinate(
            position,
            flies.map(({ position }) => position)
          );
        } while (isTakenByTrap || isTakenByFly);
      } else if (
        spawnStrategy === "custom" &&
        options.customFliesSpawnPositions
      ) {
        position = options.customFliesSpawnPositions[i];
        isTakenByTrap = this.isTakenCoordinate(position, this.traps);
        isTakenByFly = this.isTakenCoordinate(
          position,
          flies.map(({ position }) => position)
        );
        if (isTakenByTrap || isTakenByFly) {
          throw new Error("Already taken fly position");
        }
      } else {
        throw new Error("Invalid spawn strategy or missing custom positions.");
      }

      flies.push({
        position,
        isOutside: false,
        isInTrap: false,
        id: fliesCount === 1 ? `` : flies.length + 1,
      });
    }

    return flies;
  }

  private isSameCoordinate(a: Coordinate, b: Coordinate): boolean {
    return a.x === b.x && a.y === b.y;
  }

  private isTakenCoordinate(
    targetCoord: Coordinate,
    takenCoords: Coordinate[]
  ): boolean {
    return takenCoords.some((trapCoords) =>
      this.isSameCoordinate(targetCoord, trapCoords)
    );
  }

  private isOutside(coord: Coordinate): boolean {
    const isOutOfXBounds = coord.x < 0 || coord.x >= this.fieldSize;
    const isOutOfYBounds = coord.y < 0 || coord.y >= this.fieldSize;
    return isOutOfXBounds || isOutOfYBounds;
  }
  private isInTrap(coord: Coordinate): boolean {
    return this.isTakenCoordinate(coord, this.traps);
  }
  private isCollisionToFly(coord: Coordinate): boolean {
    return this.isTakenCoordinate(
      coord,
      this.flies.map(({ position }) => position)
    );
  }
  private getRandomDirection(): Coordinate {
    return this.allowedFlyMovements[
      Math.floor(Math.random() * this.allowedFlyMovements.length)
    ];
  }

  public nextStep() {
    // Определяем, кто будет двигаться
    // const fliesToMove =
    //   this.movementStrategy === "all"
    //     ? this.flies
    //     : this.movementStrategy === "one"
    //     ? [this.flies[Math.floor(Math.random() * this.flies.length)]]
    //     : this.flies.filter(() => Math.random() > 0.5);

    // Шаги разрешены только из свободных клеток
    const validFlies = this.flies.filter(
      (fly) => !fly.isOutside && !fly.isInTrap
    );

    const fliesToMove = (() => {
      if (this.movementStrategy === "all") {
        return validFlies;
      }

      if (this.movementStrategy === "one") {
        const randomFly =
          validFlies[Math.floor(Math.random() * validFlies.length)];
        return randomFly ? [randomFly] : [];
      }

      if (validFlies.length > 0) {
        const randomFlies = validFlies.filter(() => Math.random() > 0.5);
        // Если случайно ни одна муха не выбрана, то добавляем хотя бы одну
        return randomFlies.length > 0
          ? randomFlies
          : [validFlies[Math.floor(Math.random() * validFlies.length)]];
      }

      return [];
    })();

    for (const fly of fliesToMove) {
      let nextStepDirection: Coordinate;
      let newPosition: Coordinate;
      let isMovingToTrap: boolean;
      let isMovingOutside: boolean;

      do {
        nextStepDirection = this.getRandomDirection();
        newPosition = {
          ...nextStepDirection,
          x: fly.position.x + nextStepDirection.x,
          y: fly.position.y + nextStepDirection.y,
        };
        isMovingToTrap = this.isInTrap(newPosition);
        isMovingOutside = this.isOutside(newPosition);
        if (this.allowFliesCollisions) break;
        if (isMovingToTrap || isMovingOutside) break;
        // TODO проверка, что муха не улетит на первом же ходу
      } while (this.isCollisionToFly(newPosition));

      fly.position = newPosition;
      fly.isInTrap = isMovingToTrap;
      fly.isOutside = isMovingOutside;
    }

    // TODO вернуть какая муху куда наступила

    return fliesToMove.map((item) => ({
      id: item.id,
      ru: item.position.ru,
      en: item.position.en,
    }));
  }

  public isAnyFlyInCell(cell: Coordinate): boolean {
    return this.flies.some(
      (fly) => fly.position.x === cell.x && fly.position.y === cell.y
    );
  }

  public isAnyFlyOutside(): boolean {
    return this.flies.some((fly) => fly.isOutside);
  }
}
