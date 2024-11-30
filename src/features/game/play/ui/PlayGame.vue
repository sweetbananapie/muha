<script setup lang="ts">
import { computed, ref } from "vue";

import type { Options, Coordinate, Fly } from "@/shared/lib/the-fly-game";

import flyImg from "@/shared/assets/images/fly.svg";
import trapImg from "@/shared/assets/images/trap.svg";
import Message from "@/shared/ui/Message.vue";

const props = defineProps<{
  fieldSize: number;
  flies: Fly[];
  traps: Coordinate[];
  messages: string[];
}>();

const step = ref(0);

const visible = defineModel("visible", { required: true });

const isSameCoordinate = (a: Coordinate, b: Coordinate): boolean => {
  return a.x === b.x && a.y === b.y;
};

const singleFly = computed(() => props.flies.length === 1);

const gameOver = computed(() =>
  props.flies.every((fly) => fly.isInTrap || fly.isOutside)
);

const isTakenCoordinate = (
  targetCoord: Coordinate,
  takenCoords: Coordinate[]
): boolean => {
  return takenCoords.some((trapCoords) =>
    isSameCoordinate(targetCoord, trapCoords)
  );
};

const isEdgeCell = (x: number, y: number) => {
  return x === -1 || x === props.fieldSize || y === -1 || y === props.fieldSize;
};

const range = (start: number, end: number): number[] => {
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
};

const computeBackgroundImage = ({ x, y }: Coordinate) => {
  const hasTrap = isTakenCoordinate({ x, y }, props.traps) || isEdgeCell(x, y);
  const hasFly = isTakenCoordinate(
    { x, y },
    props.flies.map(({ position }) => position)
  );

  if (hasTrap && hasFly) {
    return `url(${flyImg}), url(${trapImg})`; // Муха поверх паутины
  }
  if (hasTrap) {
    return `url(${trapImg})`;
  }
  if (hasFly) {
    return `url(${flyImg})`;
  }
  return "";
};

const computeClass = ({ x, y }: Coordinate) => {
  const trap = isTakenCoordinate({ x, y }, props.traps) || isEdgeCell(x, y);
  const fly = isTakenCoordinate(
    { x, y },
    props.flies.map(({ position }) => position)
  );

  return { trap, fly };
};

const emit = defineEmits(["start", "leave", "catch", "free"]);

const handleStart = () => {
  visible.value = false;
  step.value++;
  emit("start");
};

const handleLeave = () => {
  emit("leave");
};

const handleCatch = () => {
  emit("catch");
};
const handleFree = () => {
  emit("free");
};
</script>

<template>
  <div class="relative flex-grow-0 flex-shrink-0">
    <div
      class="grid w-full bg-[#bbb]"
      :style="{
        gridTemplateRows: `repeat(${fieldSize + 2}, 1fr)`,
        gridTemplateColumns: `repeat(${fieldSize + 2}, 1fr)`,
      }"
    >
      <template v-for="y in range(-1, fieldSize)">
        <div
          v-for="x in range(-1, fieldSize)"
          :key="`${x}-${y}`"
          :class="[
            'cell aspect-square relative overflow-visible',
            'border-[2px] m-[-1px]',
            isEdgeCell(x, y)
              ? 'z-[1] border-[white]'
              : 'z-[2] border-[#c5c5c5]',
            computeClass({ x, y }),

            visible &&
            flies.some((fly) => isSameCoordinate({ x, y }, fly.position))
              ? 'hover:!z-10'
              : '',
          ]"
          :style="{
            backgroundImage: visible
              ? computeBackgroundImage({ x, y })
              : 'none',
          }"
        >
          <div
            v-if="
              visible &&
              !singleFly &&
              flies.some((fly) => isSameCoordinate({ x, y }, fly.position))
            "
            class="absolute z-[2] top-0 left-0 right-0 overflow-visible flex flex-wrap text-xs"
          >
            <div
              class="bg-white rounded border border-gray-500 p-0.5 opacity-80"
            >
              {{
                flies
                  .filter((fly) => isSameCoordinate({ x, y }, fly.position))
                  .map((item) => item.id)
                  .join(", ")
              }}
            </div>
          </div>
        </div>
      </template>
    </div>
    <Message :messages="[...messages]"></Message>
  </div>

  <div class="flex flex-col gap-4 justify-center py-4 mt-auto">
    <button
      v-if="step === 0"
      class="p-2 border border-gray-500"
      @click="handleStart"
    >
      Поехали!
    </button>

    <template v-else>
      <button class="p-2 border border-gray-500" @click="handleFree">
        Муха еще летает!
      </button>

      <button class="p-2 border border-gray-500" @click="handleCatch">
        Смэээрть!
      </button>
    </template>
    <button class="p-2 border border-gray-500" @click="handleLeave">
      Выйти в меню
    </button>
  </div>
</template>

<style>
.cell {
  width: auto;
  background: white center no-repeat;
  background-size: 90% auto, 90% auto;
}
.trap {
  background-size: 90% auto;
}
.fly {
  background-size: 60% auto;
}
.trap.fly {
  background-size: 50% auto, 90% auto;
}
</style>
