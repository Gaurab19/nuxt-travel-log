<script setup lang="ts">
import { useLocationStore } from "~~/stores/locations";

const locationStore = useLocationStore();
const router = useRouter();
useSeoMeta({ title: "Add a place | DestinationTracker" });

async function onSaved() {
  await locationStore.refresh();
  await navigateTo("/dashboard");
}
</script>

<template>
  <div class="space-y-5 p-4 lg:p-6">
    <h1 class="text-3xl font-bold">
      Add a place
    </h1>
    <PlaceForm @saved="onSaved" @cancel="router.back()" />
  </div>
</template>
