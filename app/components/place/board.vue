<script setup lang="ts">
import type { PlaceFilter } from "~~/lib/places";
import type { MapPoint, Place } from "~~/lib/types";

import { daysTravelled, filterPlaces, formatVisitDates, isVisited } from "~~/lib/places";

const props = defineProps<{
  places: Place[];
  /** Links each place to its own page. The demo has no such pages. */
  linked?: boolean;
}>();

const filter = ref<PlaceFilter>("all");
const search = ref("");
const openId = ref<number>();

const visited = computed(() => props.places.filter(place => isVisited(place)).length);
const stats = computed(() => [
  { label: "Places", value: props.places.length },
  { label: "Visited", value: visited.value },
  { label: "Still to see", value: props.places.length - visited.value },
  { label: "Days travelled", value: daysTravelled(props.places) },
]);

const shown = computed(() => filterPlaces(props.places, filter.value, search.value));
const points = computed<MapPoint[]>(() => shown.value.map(place => ({
  id: place.id,
  label: place.name,
  lat: place.lat,
  long: place.long,
  visited: isVisited(place),
})));

const filters: { value: PlaceFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "visited", label: "Visited" },
  { value: "wishlist", label: "Still to see" },
];

function toggle(id: number) {
  openId.value = openId.value === id ? undefined : id;
}
function selectOnMap(id: number) {
  openId.value = id;
  nextTick(() => document.getElementById(`place-${id}`)?.scrollIntoView({ block: "nearest" }));
}
</script>

<template>
  <div class="grid gap-5 p-4 lg:h-full lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
    <div class="flex min-h-0 flex-col gap-4 max-lg:order-2">
      <dl class="grid grid-cols-4 gap-2">
        <div
          v-for="stat in stats"
          :key="stat.label"
          class="flex flex-col-reverse justify-end"
        >
          <dt class="text-sm leading-tight">
            {{ stat.label }}
          </dt>
          <dd class="text-3xl font-bold text-primary">
            {{ stat.value }}
          </dd>
        </div>
      </dl>
      <label class="input w-full">
        <Icon name="tabler:search" size="18" />
        <span class="sr-only">Search your places</span>
        <input
          v-model="search"
          type="search"
          placeholder="Search your places"
        >
      </label>
      <fieldset class="grid grid-cols-3 gap-1 rounded-box bg-base-200 p-1">
        <legend class="sr-only">
          Show
        </legend>
        <label
          v-for="item in filters"
          :key="item.value"
          class="cursor-pointer rounded-field px-2 py-2 text-center has-checked:bg-base-100 has-checked:font-semibold has-checked:shadow-sm has-focus-visible:outline-2"
        >
          <input
            v-model="filter"
            type="radio"
            name="filter"
            :value="item.value"
            class="sr-only"
          >
          {{ item.label }}
        </label>
      </fieldset>

      <ul v-if="shown.length" class="min-h-0 flex-1 divide-y divide-base-300 lg:overflow-y-auto">
        <li
          v-for="place in shown"
          :id="`place-${place.id}`"
          :key="place.id"
        >
          <button
            type="button"
            class="flex w-full cursor-pointer items-start gap-3 rounded-field px-2 py-3 text-left hover:bg-base-200"
            :aria-expanded="openId === place.id"
            @click="toggle(place.id)"
          >
            <PlacePin class="mt-1 w-5 shrink-0" :class="isVisited(place) ? 'text-primary' : 'text-accent'" />
            <span class="min-w-0 flex-1">
              <span class="block font-semibold">{{ place.name }}</span>
              <span class="block text-sm">{{ place.visits[0] ? formatVisitDates(place.visits[0]) : "Not visited yet" }}</span>
            </span>
            <Icon
              :name="openId === place.id ? 'tabler:chevron-up' : 'tabler:chevron-down'"
              class="mt-1 shrink-0"
              size="18"
            />
          </button>
          <div v-if="openId === place.id" class="pb-4 pl-10 pr-2">
            <p v-if="place.description" class="break-words">
              {{ place.description }}
            </p>
            <PlaceVisitList :visits="place.visits" class="mt-3" />
            <NuxtLink
              v-if="linked"
              :to="`/dashboard/location/${place.slug}`"
              class="btn btn-sm mt-3"
            >
              Open place
            </NuxtLink>
          </div>
        </li>
      </ul>
      <p v-else class="py-6">
        No places match. Try another word or filter.
      </p>
    </div>
    <div class="h-80 overflow-hidden rounded-box border border-base-300 lg:h-full lg:min-h-96">
      <ClientOnly>
        <AppMap
          :points="points"
          :active-id="openId"
          @select="selectOnMap"
        />
      </ClientOnly>
    </div>
  </div>
</template>
