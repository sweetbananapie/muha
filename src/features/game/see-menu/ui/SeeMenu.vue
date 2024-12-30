<script setup lang="ts">
import { useProgress } from "@/entities/game";

const emit = defineEmits(["customize", "start"]);
const progress = useProgress();
</script>

<template>
  <div class="relative flex-grow flex-shrink-1 flex overflow-auto">
    <div>
      <b>"Муха"</b> - древняя игра, которую играли в секретных спецслужбах для
      тренировки пространственного мышления
      <br />
      <br />
      Говорят, уже за 2 месяца можно развить почти фотографическую память!
      <br />
      <br />
      Как играть?
      <br />
      Вы запоминаете положение мухи и начинаете игру. Муху станет невидимой.
      Игра будет озвучивать смещения мухи, а ваша задача - визуализировать и
      ответить, в какой клетке она сейчас находится: в паутине или в воздухе
      <br />
      <br />
      <template v-if="progress.games.value > 5">
        Каждую неделю рекомендуется усложнять игру:
        <br />
        <br />
        Расширяя поле на 1 клетку
        <br />
        <br />
        Затем, когда клеток будет больше 10, но игра будет казаться слишком
        легкой, можно добавить 1 муху.
        <br />
        <br />
        Затем, можно добавлять клетки ловушки, если вы совсем виртуоз!
      </template>
    </div>
  </div>

  <div
    class="flex flex-col flex-grow-0 flex-shrink-0 gap-4 justify-center py-4"
  >
    <button
      v-if="progress.games.value > 2"
      class="p-2 border-[4px] rounded-[10px] border-my-purple text-my-purple font-bold"
      @click="emit('customize')"
    >
      Играть на моих правилах
    </button>

    <button
      class="p-2 border-[4px] rounded-[10px] border-my-green text-my-green font-bold"
      @click="emit('start')"
    >
      Начать игру!
    </button>
  </div>
</template>
