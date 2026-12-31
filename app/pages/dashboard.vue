<script setup lang="ts">
import { useLocationStore } from "~~/stores/locations";

const locationStore = useLocationStore();

const isSideBarOpen = useCookie<boolean>("isSideBarOpen", {
  default: () => true,
  watch: true,
});
</script>

<template>
  <div class="flex flex-1 flex-col md:flex-row lg:h-[calc(100dvh-4rem)] lg:flex-none">
    <nav
      aria-label="Your places"
      class="flex shrink-0 gap-1 border-base-300 bg-base-200 p-2 transition-[width] max-md:border-b md:flex-col md:border-r motion-reduce:transition-none"
      :class="isSideBarOpen ? 'md:w-60' : 'md:w-16'"
    >
      <button
        type="button"
        class="btn btn-ghost btn-square self-end max-md:hidden"
        :aria-label="isSideBarOpen ? 'Make the menu narrow' : 'Make the menu wide'"
        @click="isSideBarOpen = !isSideBarOpen"
      >
        <Icon :name="isSideBarOpen ? 'tabler:chevron-left' : 'tabler:chevron-right'" size="22" />
      </button>
      <SidebarButton
        title="My places"
        redirect-link="/dashboard"
        icon="tabler:map-2"
        :is-side-bar-open="isSideBarOpen"
      />
      <SidebarButton
        title="Add a place"
        redirect-link="/dashboard/add"
        icon="tabler:circle-plus"
        :is-side-bar-open="isSideBarOpen"
      />
      <div v-if="locationStore.sidebarItems.length" class="mt-2 min-h-0 flex-1 overflow-y-auto border-t border-base-300 pt-2 max-md:hidden">
        <SidebarButton
          v-for="item in locationStore.sidebarItems"
          :key="item.id"
          :title="item.label"
          :redirect-link="item.href"
          :icon="item.icon"
          :is-side-bar-open="isSideBarOpen"
        />
      </div>
    </nav>
    <div class="min-w-0 flex-1 lg:overflow-y-auto">
      <div
        v-if="locationStore.loading"
        class="grid h-60 place-items-center"
        role="status"
      >
        <span class="loading loading-spinner loading-lg text-primary" />
        <span class="sr-only">Loading your places</span>
      </div>
      <div
        v-else-if="locationStore.error"
        role="alert"
        class="space-y-4 p-6"
      >
        <h1 class="text-2xl font-bold">
          Your places didn't load
        </h1>
        <p>{{ locationStore.error.statusCode === 401 ? "You're signed out. Sign in to see them." : "Check your connection, then try again." }}</p>
        <NuxtLink
          v-if="locationStore.error.statusCode === 401"
          to="/"
          class="btn btn-primary"
        >
          Go to sign in
        </NuxtLink>
        <button
          v-else
          class="btn btn-primary"
          @click="locationStore.refresh()"
        >
          Try again
        </button>
      </div>
      <NuxtPage v-else />
    </div>
  </div>
</template>
