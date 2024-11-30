<script setup lang="ts">
import { useGame, useOptions } from "@/entities/game";
import { CustomizeGame, PlayGame } from "@/features/game";
import { ref } from "vue";

const { options } = useOptions();
const { game, flies, traps, fieldSize, startGame, nextStep } = useGame();
const visible = ref(true);
const messages = ref<string[]>([]);

const handleSaveSettings = () => {
  startGame(options.value);
  visible.value = true;
  messages.value = ['Запомните положение мухи и нажмите "Поехали!"'];
};

const handleLeave = () => {
  game.value = null;
};

const handleStart = () => {
  messages.value = nextStep() || [];
};

const handleCatch = () => {
  const isCatch = flies.value.some((item) => item.isInTrap || item.isOutside);
  visible.value = true;
  if (isCatch) {
    messages.value = ["Вы выиграли", "Все равно лох"];
  } else {
    messages.value = ["Вы проебали", "Лох"];
  }
};
const handleFree = () => {
  const isFree = flies.value.every((item) => !item.isInTrap && !item.isOutside);
  if (isFree) {
    messages.value = nextStep() || [];
  } else {
    visible.value = true;
    messages.value = ["Вы проебали", "Лох"];
  }
};
</script>

<template>
  <div class="max-w-[450px] p-4 mx-auto h-[100vh] flex flex-col">
    <CustomizeGame
      v-if="!game"
      v-model:settings="options"
      @saved="handleSaveSettings"
    />

    <PlayGame
      v-else
      :field-size
      :flies
      :traps
      :messages
      v-model:visible="visible"
      @leave="handleLeave()"
      @start="handleStart()"
      @catch="handleCatch()"
      @free="handleFree()"
    />
  </div>
</template>
