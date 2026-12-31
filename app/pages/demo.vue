<script setup lang="ts">
import { samplePlaces } from "~~/lib/sample-places";
import { useAuthStore } from "~~/stores/auth";

const authStore = useAuthStore();
useSeoMeta({ title: "Demo | DestinationTracker", description: "Look around DestinationTracker with made-up trips in Nepal." });
</script>

<template>
  <div class="flex flex-1 flex-col lg:h-[calc(100dvh-4rem)] lg:flex-none">
    <p class="bg-base-200 px-4 py-3">
      These are made-up trips, so you can look around.
      <NuxtLink
        v-if="authStore.user"
        to="/dashboard"
        class="link font-semibold"
      >
        Go to your own places
      </NuxtLink>
      <template v-else>
        <NuxtLink to="/" class="link font-semibold">
          Sign in
        </NuxtLink> to add your own places.
      </template>
    </p>
    <h1 class="sr-only">
      Demo
    </h1>
    <PlaceBoard :places="samplePlaces" class="min-h-0 flex-1" />
  </div>
</template>
