<script setup lang="ts">
import { useLocationStore } from "~~/stores/locations";

const route = useRoute();
const locationStore = useLocationStore();

const location = computed(() => locationStore.locations.find(({ slug }) => slug === route.params.slug));
</script>

<template>
  <div class="p-6">
    <span
      v-if="locationStore.status === 'pending'"
      class="loading loading-infinity loading-xl text-primary"
      aria-label="Loading location"
    />
    <template v-else-if="location">
      <h1 class="text-2xl font-bold text-primary">
        {{ location.name }}
      </h1>
      <p v-if="location.description" class="mt-3">
        {{ location.description }}
      </p>
      <p class="mt-3 text-sm">
        {{ location.lat }}, {{ location.long }}
      </p>
    </template>
    <template v-else>
      <h1 class="text-2xl font-bold">
        Location not found
      </h1>
      <NuxtLink to="/dashboard" class="btn btn-primary mt-4">
        Back to dashboard
      </NuxtLink>
    </template>
  </div>
</template>
