<script setup lang="ts">
const props = defineProps<{
  title: string;
  redirectLink: string;
  icon: string;
  isSideBarOpen: boolean;
}>();
</script>

<template>
  <NuxtLink
    :to="props.redirectLink"
    exact-active-class="bg-base-300 font-semibold"
    class="flex min-h-11 items-center gap-3 rounded-field px-3 hover:bg-base-300"
    :class="{ 'justify-center': !props.isSideBarOpen }"
    :title="props.isSideBarOpen ? undefined : props.title"
  >
    <Icon
      :name="props.icon"
      size="22"
      class="shrink-0"
    />
    <span :class="props.isSideBarOpen ? 'truncate' : 'sr-only'">{{ props.title }}</span>
  </NuxtLink>
</template>
