<script setup lang="ts">
import { isVisited } from "~~/lib/places";
import { samplePlaces } from "~~/lib/sample-places";
import { useAuthStore } from "~~/stores/auth";

const authStore = useAuthStore();
const points = samplePlaces.map(place => ({ ...place, label: place.name, visited: isVisited(place) }));

useSeoMeta({
  title: "DestinationTracker: a map of everywhere you've been",
  description: "Pin the places you've visited and the ones you still want to see, and keep notes on every trip.",
});
</script>

<template>
  <div class="grid flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
    <div class="flex flex-col justify-center gap-6 px-5 py-12 lg:pl-[max(1.25rem,calc((100vw-80rem)/2))] lg:pr-12">
      <h1 class="text-5xl leading-[1.05] font-bold text-balance lg:text-6xl">
        Your travels, on one map
      </h1>
      <p class="max-w-prose text-lg">
        Pin the places you've been and the ones you still want to see. Add the dates and a few notes each time you go, so you remember more than the photos.
      </p>
      <div class="flex flex-wrap items-center gap-3">
        <NuxtLink
          v-if="authStore.user"
          to="/dashboard"
          class="btn btn-primary btn-lg"
        >
          Open my places
        </NuxtLink>
        <NuxtLink
          v-else
          to="/demo"
          class="btn btn-primary btn-lg"
        >
          Try the demo
        </NuxtLink>
      </div>
      <div v-if="!authStore.user" class="space-y-3">
        <p>Or start your own map:</p>
        <AuthButton large />
      </div>
    </div>
    <div class="min-h-96 border-base-300 max-lg:border-t lg:border-l">
      <ClientOnly>
        <AppMap :points="points" />
      </ClientOnly>
    </div>
  </div>
</template>
