<script setup lang="ts">
import { useLocationStore } from "~~/stores/locations";

const locationStore = useLocationStore();

const route = useRoute();
const config = useRuntimeConfig();
console.warn("current build version: ", config.public.appVersion);
const isSideBarOpen = useCookie<boolean>("isSideBarOpen", {
  default: () => true,
  watch: true,
});
function toggleSidebar() {
  isSideBarOpen.value = !isSideBarOpen.value;
}

const selectedPoint = computed(() => {
  const selected = locationStore.locations.find(({ slug }) => slug === route.params.slug);
  return locationStore.mapPoints.find(({ id }) => id === selected?.id);
});
</script>

<template>
  <div class="flex flex-1">
    <div class="bg-base-200 transition-all duration-300 ease-in-out" :class="isSideBarOpen ? 'w-64' : 'w-16'">
      <div
        class="flex hover:cursor-pointer hover:bg-base-200 p-2"
        :class="isSideBarOpen ? 'justify-end' : 'justify-center'"
        @click="toggleSidebar()"
      >
        <Icon :name="isSideBarOpen ? 'tabler:chevron-left' : 'tabler:chevron-right'" size="32" />
      </div>
      <div class="flex flex-col gap-2">
        <SidebarButton
          title="Dashboard"
          redirect-link="/dashboard"
          icon="tabler:layout-dashboard"
          :is-side-bar-open="isSideBarOpen"
        />
        <SidebarButton
          title="Add Location"
          redirect-link="/dashboard/add"
          icon="tabler:circle-plus-filled"
          :is-side-bar-open="isSideBarOpen"
        />
        <ClientOnly>
          <div v-if="locationStore.status === 'pending' || locationStore.sidebarItems.length" class="divider" />
          <div v-if="locationStore.status === 'pending'" class="px-4">
            <div class="skeleton h-4 w-full" />
          </div>
          <div v-else-if="locationStore.sidebarItems.length" class="flex flex-col">
            <SidebarButton
              v-for="item in locationStore.sidebarItems"
              :key="item.id"
              :title="item.label"
              :redirect-link="item.href"
              :icon="item.icon"
              :is-side-bar-open="isSideBarOpen"
            />
          </div>
          <template #fallback>
            <div class="divider" />
            <div class="px-4">
              <div class="skeleton h-4 w-full" />
            </div>
          </template>
        </ClientOnly>
        <div class="divider" />
        <SidebarButton
          title="Sign Out"
          redirect-link="/sign-out"
          icon="tabler:logout-2"
          :is-side-bar-open="isSideBarOpen"
        />
      </div>
    </div>
    <div class="flex-1 flex flex-col">
      <div v-if="route.path === '/dashboard'" class="flex-1 flex flex-col">
        <!-- Top Navbar -->
        <header class="bg-base-100 shadow-sm px-6 py-3 flex items-center justify-between border-b border-base-300">
          <h1 class="text-xl font-semibold text-primary flex items-center gap-2">
            <Icon name="tabler:home" class="text-error size-8 me-2" />
            Dashboard
          </h1>
        </header>
      </div>
      <NuxtPage />
      <AppMap
        v-if="route.path === '/dashboard'"
        class="h-[400px] mt-6"
        :points="locationStore.mapPoints"
      />
      <AppMap
        v-else-if="selectedPoint"
        :key="selectedPoint.id"
        class="h-[400px] mt-6"
        :points="[selectedPoint]"
      />
    </div>
  </div>
</template>
