<script setup lang="ts">
import type { LatLongItem, MapPoint } from "~~/lib/types";

import { CENTER_NEPAL } from "~~/lib/constants";
import "leaflet/dist/leaflet.css";

const props = withDefaults(defineProps<{
  points?: MapPoint[];
  /** The point to bring into the middle. */
  activeId?: number;
  /** Lets people choose a spot by clicking the map or dragging the pin. */
  pickable?: boolean;
}>(), { points: () => [] });

const emit = defineEmits<{ select: [id: number] }>();
const picked = defineModel<LatLongItem>("picked");

// The part of Leaflet's map object used here.
type LeafletMap = {
  fitBounds: (bounds: [number, number][], options: { padding: [number, number]; maxZoom: number }) => unknown;
  setView: (center: [number, number], zoom: number) => unknown;
  getZoom: () => number;
};
type LeafletMouseEvent = { latlng: { lat: number; lng: number } };

const map = shallowRef<LeafletMap>();

const toPair = ({ lat, long }: LatLongItem): [number, number] => [lat, long];
// Five decimals is about a metre.
const round = (value: number) => Math.round(value * 1e5) / 1e5;

// Moves the map so every point is visible. With no points, it stays on Nepal.
function showPoints() {
  if (map.value && props.points.length)
    map.value.fitBounds(props.points.map(toPair), { padding: [48, 48], maxZoom: 12 });
}
function onReady(leafletMap: LeafletMap) {
  map.value = leafletMap;
  if (picked.value)
    leafletMap.setView(toPair(picked.value), 11);
  showPoints();
}
watch(() => props.points, showPoints);
watch(() => props.activeId, (id) => {
  const point = props.points.find(item => item.id === id);
  if (point)
    map.value?.setView(toPair(point), Math.max(map.value.getZoom(), 9));
  else
    showPoints();
});

function pick({ lat, lng }: { lat: number; lng: number }) {
  // Leaflet keeps counting past 180 when the map is dragged around the world.
  picked.value = { lat: round(lat), long: round(((lng + 180) % 360 + 360) % 360 - 180) };
}

/** For the parent: centre the map on a search result. */
function goTo(point: LatLongItem) {
  map.value?.setView(toPair(point), 12);
}
defineExpose({ goTo });

const attribution = "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> contributors";
</script>

<template>
  <LMap
    :zoom="7"
    :min-zoom="2"
    :max-zoom="19"
    :center="CENTER_NEPAL"
    :use-global-leaflet="false"
    @ready="onReady"
    @click="(event: LeafletMouseEvent) => pickable && event.latlng && pick(event.latlng)"
  >
    <LTileLayer
      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      :attribution="attribution"
      layer-type="base"
      name="Basemap"
    />
    <LMarker
      v-for="point in points"
      :key="`${point.id}-${point.visited}-${point.id === activeId}`"
      :lat-lng="toPair(point)"
      :options="{ title: point.label }"
      @click="emit('select', point.id)"
    >
      <LIcon
        :icon-size="[30, 38]"
        :icon-anchor="[15, 37]"
        :class-name="`map-pin ${point.visited ? 'is-visited' : ''} ${point.id === activeId ? 'is-active' : ''}`"
      >
        <PlacePin />
      </LIcon>
    </LMarker>
    <LMarker
      v-if="pickable && picked"
      :lat-lng="toPair(picked)"
      draggable
      :options="{ title: 'Chosen spot' }"
      @update:lat-lng="pick"
    >
      <LIcon
        :icon-size="[36, 46]"
        :icon-anchor="[18, 45]"
        class-name="map-pin"
      >
        <PlacePin />
      </LIcon>
    </LMarker>
  </LMap>
</template>
