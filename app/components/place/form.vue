<script setup lang="ts">
import type { LatLongItem, Place, SearchResult } from "~~/lib/types";
import type { FetchError } from "ofetch";

import { toTypedSchema } from "@vee-validate/zod";
import { LocationInsertSchema } from "~~/lib/db/schema/location";

const props = defineProps<{ place?: Place }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const { handleSubmit, errors, meta, setErrors, setFieldValue, values, isSubmitting } = useForm({
  validationSchema: toTypedSchema(LocationInsertSchema),
  initialValues: {
    name: props.place?.name ?? "",
    description: props.place?.description ?? "",
    lat: props.place?.lat,
    long: props.place?.long,
  },
});

const picked = computed<LatLongItem | undefined>({
  get: () => typeof values.lat === "number" && typeof values.long === "number" ? { lat: values.lat, long: values.long } : undefined,
  set: (point) => {
    setFieldValue("lat", point?.lat);
    setFieldValue("long", point?.long);
  },
});

const map = useTemplateRef<{ goTo: (point: LatLongItem) => void }>("map");
const query = ref("");
const results = ref<SearchResult[]>();
const searching = ref(false);
const searchError = ref("");

async function search() {
  if (searching.value)
    return;
  searching.value = true;
  searchError.value = "";
  results.value = undefined;
  try {
    results.value = await $fetch<SearchResult[]>("/api/search", { query: { q: query.value } });
  }
  catch (error) {
    searchError.value = (error as FetchError).statusMessage || "Place search isn't available right now.";
  }
  finally {
    searching.value = false;
  }
}
function choose(result: SearchResult) {
  picked.value = { lat: result.lat, long: result.long };
  if (!values.name)
    setFieldValue("name", result.name.slice(0, 100));
  map.value?.goTo(result);
  results.value = undefined;
}

const submitError = ref("");
const saved = ref(false);
const submit = handleSubmit(async (body) => {
  submitError.value = "";
  try {
    await $fetch(props.place ? `/api/location/${props.place.slug}` : "/api/location", { method: props.place ? "PUT" : "POST", body });
    saved.value = true;
    emit("saved");
  }
  catch (error) {
    const { data, statusMessage } = error as FetchError;
    if (data?.data)
      setErrors(data.data);
    submitError.value = data?.statusMessage || statusMessage || "That didn't save. Check your connection and try again.";
  }
});

onBeforeRouteLeave(() => {
  // eslint-disable-next-line no-alert
  return !meta.value.dirty || saved.value || window.confirm("Leave without saving your changes?");
});
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
    <div class="flex flex-col gap-3">
      <form
        class="flex gap-2"
        role="search"
        @submit.prevent="search"
      >
        <label class="input flex-1">
          <Icon name="tabler:search" size="18" />
          <span class="sr-only">Find a place</span>
          <input
            v-model="query"
            type="search"
            minlength="2"
            maxlength="100"
            required
            placeholder="Find a place, such as Rara Lake"
          >
        </label>
        <button
          class="btn"
          type="submit"
          :disabled="searching"
        >
          <span v-if="searching" class="loading loading-spinner loading-sm" />
          Search
        </button>
      </form>
      <p
        v-if="searchError"
        role="alert"
        class="text-error"
      >
        {{ searchError }}
      </p>
      <ul v-if="results?.length" class="divide-y divide-base-300 rounded-box border border-base-300">
        <li v-for="result in results" :key="result.id">
          <button
            type="button"
            class="w-full cursor-pointer px-3 py-2 text-left hover:bg-base-200"
            @click="choose(result)"
          >
            <span class="block font-semibold">{{ result.name }}</span>
            <span class="block text-sm">{{ result.detail }}</span>
          </button>
        </li>
      </ul>
      <p v-else-if="results" role="status">
        Nothing found. Try another spelling, or click the map.
      </p>
      <div class="h-80 overflow-hidden rounded-box border border-base-300 lg:h-[30rem]">
        <ClientOnly>
          <AppMap
            ref="map"
            v-model:picked="picked"
            pickable
          />
        </ClientOnly>
      </div>
      <p class="text-sm">
        Click the map to drop a pin, or drag the pin to move it.
      </p>
    </div>

    <form
      class="flex flex-col gap-4"
      novalidate
      @submit.prevent="submit"
    >
      <p
        v-if="submitError"
        role="alert"
        class="alert alert-error"
      >
        {{ submitError }}
      </p>
      <AppFormField
        label="Name"
        name="name"
        :error="errors.name"
        :disabled="isSubmitting"
      />
      <AppFormField
        label="Notes"
        type="textarea"
        name="description"
        :error="errors.description"
        :disabled="isSubmitting"
      />
      <div class="grid grid-cols-2 gap-3">
        <AppFormField
          label="Latitude"
          type="number"
          name="lat"
          :error="errors.lat && 'Choose a spot on the map, or type -90 to 90'"
          :disabled="isSubmitting"
        />
        <AppFormField
          label="Longitude"
          type="number"
          name="long"
          :error="errors.long && 'Choose a spot on the map, or type -180 to 180'"
          :disabled="isSubmitting"
        />
      </div>
      <div class="flex gap-3">
        <button
          class="btn btn-primary"
          type="submit"
          :disabled="isSubmitting"
        >
          <span v-if="isSubmitting" class="loading loading-spinner loading-sm" />
          {{ place ? "Save changes" : "Add place" }}
        </button>
        <button
          class="btn btn-ghost"
          type="button"
          :disabled="isSubmitting"
          @click="emit('cancel')"
        >
          Cancel
        </button>
      </div>
    </form>
  </div>
</template>
