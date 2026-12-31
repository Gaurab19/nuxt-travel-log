<script lang="ts" setup>
const colorMode = useColorMode();
const isDark = computed({
  get() {
    return colorMode.value === "dark";
  },
  set(value: boolean) {
    colorMode.preference = value ? "dark" : "light";
  },
});
</script>

<template>
  <ClientOnly>
    <label class="btn btn-ghost btn-circle swap swap-rotate">
      <input
        v-model="isDark"
        type="checkbox"
        aria-label="Dark theme"
      >
      <Icon
        class="swap-on"
        name="tabler:sun"
        size="22"
      />
      <Icon
        class="swap-off"
        name="tabler:moon"
        size="22"
      />
    </label>
    <template #fallback>
      <span class="size-10" />
    </template>
  </ClientOnly>
</template>
