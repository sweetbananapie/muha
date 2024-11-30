<script setup lang="ts">
import { Options } from "@/shared/lib/the-fly-game";
import { reactive, ref } from "vue";

// const settings = reactive<Options>({
//   /** Размер поля (по умолчанию 5x5) */
//   fieldSize: 5,

//   /** Количество ловушек для мух (по умолчанию 0) */
//   trapsCount: 0,
//   /** Где спавнятся ловушки для мух */
//   trapsSpawnStrategy: "random",
//   /** Если стратегия custom, то эти позиции ловушек для мух используются */
//   // customTrapsSpawnPositions: undefined,

//   /** Количество мух (по умолчанию 1) */
//   fliesCount: 1,
//   /** Где спавнятся мухи */
//   fliesSpawnStrategy: "random",
//   /** Если стратегия custom, то эти позиции мух используются */
//   // customFliesSpawnPositions: false,
//   /** Сколько мух делают ход за одну итерацию */
//   movementStrategy: "one",

//   /** Можно ли мухам двигаться по диагонали */
//   allowDiagonalMoves: false,
//   /** Можно ли мухам сталкиваться друг с другом. Предупреждение: этот параметр не влияет на поведение мухи, если она шагает в ловушку или за пределы поля, даже если на координате уже есть муха */
//   allowFliesCollisions: false,
// });

const settings = defineModel<Options>("settings", { required: true });

const emits = defineEmits(["saved"]);

const handleSaved = () => {
  emits(`saved`);
};
</script>

<template>
  <div>
    <h1>Настройки игры</h1>

    <label class="block py-2">
      <div>Размер поля (по умолчанию 5x5)</div>
      <input
        autofocus
        type="number"
        class="border border-[black]"
        v-model.number="settings.fieldSize"
        placeholder="5"
      />
    </label>
    <label class="block py-2">
      <div>Количество ловушек для мух (по умолчанию 0)</div>
      <input
        type="number"
        class="border border-[black]"
        v-model.number="settings.trapsCount"
        placeholder="0"
      />
    </label>

    <!-- <label class="block py-2">
      <div>Где спавнятся ловушки для мух</div>
      <input
        type="number"
        class="border border-[black]"
        v-model="settings.trapsSpawnStrategy"
        placeholder="5"
      />
    </label> -->

    <label class="block py-2">
      <div>Количество мух (по умолчанию 1)</div>
      <input
        type="number"
        class="border border-[black]"
        v-model="settings.fliesCount"
        placeholder="1"
      />
    </label>
    <!-- <label class="block py-2">
      <div>Где спавнятся мухи</div>
      <input
        type="number"
        class="border border-[black]"
        v-model="settings.fliesSpawnStrategy"
        placeholder="5"
      />
    </label> -->
    <div>Сколько мух делают ход за одну итерацию</div>
    <select name="movementStrategy" v-model="settings.movementStrategy">
      <option v-for="item in ['all', 'one', 'randomButOne']" :value="item">
        {{ item }}
      </option>
    </select>

    <label class="block py-2">
      <input type="checkbox" v-model="settings.allowDiagonalMoves" />
      <span>Можно ли мухам двигаться по диагонали</span>
    </label>

    <label class="block py-2">
      <input type="checkbox" v-model="settings.allowFliesCollisions" />
      <span>
        Можно ли мухам сталкиваться друг с другом. <br />
        Предупреждение: этот параметр не влияет на поведение мухи, если она
        шагает в ловушку или за пределы поля, даже если на координате уже есть
        муха
      </span>
    </label>
  </div>

  <div class="mt-auto py-4">
    <button
      @click="handleSaved"
      class="border border-[green] p-3 mx-auto block"
    >
      Начать игру
    </button>
  </div>
</template>
