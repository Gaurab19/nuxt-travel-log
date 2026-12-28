<script setup lang="ts">
import type { PropType } from "vue";

import type { MapPoint } from "../../../lib/types";

import { CENTER_NEPAL } from "../../../lib/constants";
import "leaflet/dist/leaflet.css";

const props = defineProps({
  zoom: {
    type: Number,
    default: 12,
  },
  height: {
    type: String,
    default: "350px",
  },
  attributionLight: {
    type: String,
    default: "&copy; <a href=\"https://www.openstreetmap.org/\">OpenStreetMap</a> contributors",
  },
  attributionDark: {
    type: String,
    default:
      "&copy; <a href=\"https://www.openstreetmap.org/\">OpenStreetMap</a> contributors &copy; CARTO",
  },
  tileUrlLight: {
    type: String,
    default: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  },
  tileUrlDark: {
    type: String,
    default:
      "https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png",
  },
  minZoom: {
    type: Number,
    default: 1,
  },
  maxZoom: {
    type: Number,
    default: 19,
  },
  points: {
    type: Array as PropType<MapPoint[]>,
    default: () => [],
  },
});

// The part of Leaflet's map object used here.
type LeafletMap = {
  fitBounds: (bounds: [number, number][], options: { padding: [number, number]; maxZoom: number }) => unknown;
};

const colorMode = useColorMode();

const map = shallowRef<LeafletMap>();

// Moves the map so every point is visible. With no points, it stays on Nepal.
function showPoints() {
  if (map.value && props.points.length)
    map.value.fitBounds(props.points.map(({ lat, long }): [number, number] => [lat, long]), { padding: [40, 40], maxZoom: props.zoom });
}
function onReady(leafletMap: LeafletMap) {
  map.value = leafletMap;
  showPoints();
}
watch(() => props.points, showPoints);

// Dynamic values
const tileUrl = computed(() =>
  colorMode.value === "dark" ? props.tileUrlDark : props.tileUrlLight,
);
const attribution = computed(() =>
  colorMode.value === "dark" ? props.attributionDark : props.attributionLight,
);
</script>

<template>
  <ClientOnly>
    <LMap
      :style="{ height: props.height }"
      :zoom="props.zoom"
      :center="CENTER_NEPAL"
      :use-global-leaflet="false"
      @ready="onReady"
    >
      <LTileLayer
        :url="tileUrl"
        :attribution="attribution"
        layer-type="base"
        name="Basemap"
        :min-zoom="props.minZoom"
        :max-zoom="props.maxZoom"
      />

      <LMarker
        v-for="point in props.points"
        :key="point.id"
        :lat-lng="[point.lat, point.long]"
        :draggable="false"
      >
        <LTooltip>{{ point.description ? `${point.label}: ${point.description}` : point.label }}</LTooltip>
      </LMarker>
    </LMap>
  </ClientOnly>
</template>

<style scoped>
.leaflet-control,
.leaflet-container a {
  color: white;
}
</style>
