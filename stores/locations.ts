import type { MapPoint, SidebarItem } from "~~/lib/types";

export const useLocationStore = defineStore("useLocationStore", () => {
  const { data, status, refresh } = useFetch("/api/location", {
    lazy: true,
  });

  const locations = computed(() => data.value?.data ?? []);

  const sidebarItems = computed<SidebarItem[]>(() => locations.value.map(location => ({
    id: location.id,
    label: location.name,
    icon: "tabler:map-pin-filled",
    href: `/dashboard/location/${location.slug}`,
  })));

  const mapPoints = computed<MapPoint[]>(() => locations.value.map(location => ({
    id: location.id,
    label: location.name,
    description: location.description,
    lat: location.lat,
    long: location.long,
  })));

  return {
    data,
    locations,
    sidebarItems,
    mapPoints,
    status,
    refresh,
  };
});
