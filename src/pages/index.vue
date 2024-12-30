<script setup lang="ts">
import { useGame, useOptions, useProgress } from "@/entities/game";
import { CustomizeGame, PlayGame, SeeMenu } from "@/features/game";
import Message from "@/shared/ui/Message.vue";
import { nextTick, ref } from "vue";

const { options } = useOptions();
const { game, flies, traps, fieldSize, startGame, nextStep } = useGame();
const progress = useProgress();

const visible = ref(true);
const messages = ref<string[]>([]);

const handleStart = async () => {
  game.value = null;
  await nextTick();
  startGame(progress.recomendedOptions.value);
  visible.value = true;
};
const handleStartCustom = async () => {
  game.value = null;
  await nextTick();
  startGame(options.value);
  visible.value = true;
};
const handleCustomize = () => {
  messages.value = [];
  isCustom.value = true;
};

const handleLeave = () => {
  isCustom.value = false;
  game.value = null;
};

const handleLoose = () => {
  progress.addLose();
};
const handleWin = () => {
  progress.addWin();
};
const isCustom = ref(false);
</script>

<template>
  <div class="absolute inset-0">
    <div class="!h-full max-w-[450px] p-4 mx-auto flex flex-col">
      <SeeMenu
        v-if="!game && !isCustom"
        @customize="handleCustomize"
        @start="handleStart"
      ></SeeMenu>

      <CustomizeGame
        v-if="!game && isCustom"
        v-model:settings="options"
        @saved="handleStartCustom"
      />

      <PlayGame
        v-if="game"
        :field-size
        :flies
        :traps
        :next-step="nextStep"
        v-model:visible="visible"
        :countWinsAndLoses="!isCustom"
        @leave="handleLeave()"
        @loose="handleLoose()"
        @win="handleWin()"
        @restart="!isCustom ? handleStart() : handleStartCustom()"
      />
      <Message :messages="[...messages]" :duration="1000"></Message>
    </div>
  </div>
</template>
