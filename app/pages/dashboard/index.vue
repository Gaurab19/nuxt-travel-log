<script setup lang="ts">
import { useLocationStore } from "~~/stores/locations";

const locationStore = useLocationStore();
useSeoMeta({ title: "My places | DestinationTracker" });
</script>

<template>
  <div class="lg:h-full">
    <h1 class="sr-only">
      My places
    </h1>
    <PlaceBoard
      v-if="locationStore.locations.length"
      :places="locationStore.locations"
      linked
    />
    <div v-else class="mx-auto max-w-md space-y-4 px-5 py-16">
      <PlacePin class="w-10 text-accent" />
      <h2 class="text-3xl font-bold">
        Where have you been?
      </h2>
      <p>Add a place you've visited, or one you want to see, and it will appear on your map.</p>
      <NuxtLink to="/dashboard/add" class="btn btn-primary">
        Add your first place
      </NuxtLink>
    </div>
  </div>
</template>
