import type { Place, SidebarItem } from "~~/lib/types";

export const useLocationStore = defineStore("useLocationStore", () => {
  const { data, status, error, refresh } = useFetch<{ data: Place[] }>("/api/location", {
    lazy: true,
  });

  const locations = computed(() => data.value?.data ?? []);
  // Only the first load shows a spinner. Later ones keep what is on screen.
  const loading = computed(() => !data.value && !error.value);

  const sidebarItems = computed<SidebarItem[]>(() => locations.value.map(location => ({
    id: location.id,
    label: location.name,
    icon: "tabler:map-pin-filled",
    href: `/dashboard/location/${location.slug}`,
  })));

  return {
    data,
    error,
    loading,
    locations,
    sidebarItems,
    status,
    refresh,
  };
});
