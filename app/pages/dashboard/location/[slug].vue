<script setup lang="ts">
import type { Visit } from "~~/lib/types";
import type { FetchError } from "ofetch";

import { isVisited } from "~~/lib/places";
import { useLocationStore } from "~~/stores/locations";

const route = useRoute();
const locationStore = useLocationStore();

const place = computed(() => locationStore.locations.find(({ slug }) => slug === route.params.slug));
const points = computed(() => place.value ? [{ ...place.value, label: place.value.name, visited: isVisited(place.value) }] : []);
useSeoMeta({ title: () => `${place.value?.name ?? "Place not found"} | DestinationTracker` });

const editing = ref(false);
/** The visit being edited, or "new" while adding one. */
const openVisit = ref<number | "new">();

async function onSaved() {
  await locationStore.refresh();
  editing.value = false;
  openVisit.value = undefined;
}

// What the confirmation dialog is about to delete.
const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const removing = ref<Visit | "place">();
const deleting = ref(false);
const deleteError = ref("");

function confirmDelete(target: Visit | "place") {
  removing.value = target;
  deleteError.value = "";
  dialog.value?.showModal();
}
async function remove() {
  if (!place.value || !removing.value)
    return;
  deleting.value = true;
  deleteError.value = "";
  const path = `/api/location/${place.value.slug}`;
  const wholePlace = removing.value === "place";
  try {
    await $fetch(removing.value === "place" ? path : `${path}/visits/${removing.value.id}`, { method: "DELETE" });
    dialog.value?.close();
    if (wholePlace)
      await navigateTo("/dashboard");
    await locationStore.refresh();
  }
  catch (error) {
    deleteError.value = (error as FetchError).data?.statusMessage || "That didn't delete. Check your connection and try again.";
  }
  finally {
    deleting.value = false;
  }
}
</script>

<template>
  <div class="p-4 lg:p-6">
    <div v-if="!place" class="space-y-4">
      <h1 class="text-3xl font-bold">
        Place not found
      </h1>
      <p>It may have been deleted.</p>
      <NuxtLink to="/dashboard" class="btn btn-primary">
        Back to my places
      </NuxtLink>
    </div>
    <div v-else-if="editing" class="space-y-5">
      <h1 class="text-3xl font-bold">
        Edit {{ place.name }}
      </h1>
      <PlaceForm
        :place="place"
        @saved="onSaved"
        @cancel="editing = false"
      />
    </div>
    <div v-else class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div class="space-y-6">
        <div class="space-y-3">
          <h1 class="text-4xl font-bold break-words">
            {{ place.name }}
          </h1>
          <p v-if="place.description" class="max-w-prose whitespace-pre-line break-words">
            {{ place.description }}
          </p>
          <div class="flex gap-2">
            <button
              type="button"
              class="btn btn-sm"
              @click="editing = true"
            >
              Edit place
            </button>
            <button
              type="button"
              class="btn btn-sm btn-ghost text-error"
              @click="confirmDelete('place')"
            >
              Delete place
            </button>
          </div>
        </div>
        <section class="space-y-4">
          <h2 class="text-2xl font-bold">
            Visits
          </h2>
          <PlaceVisitForm
            v-if="openVisit === 'new'"
            :slug="place.slug"
            @saved="onSaved"
            @cancel="openVisit = undefined"
          />
          <button
            v-else
            type="button"
            class="btn btn-primary"
            @click="openVisit = 'new'"
          >
            Add a visit
          </button>
          <p v-if="!place.visits.length && !openVisit">
            You haven't logged a visit here yet, so it's on your "Still to see" list.
          </p>
          <PlaceVisitList :visits="place.visits">
            <template #default="{ visit }">
              <PlaceVisitForm
                v-if="openVisit === visit.id"
                class="mt-2"
                :slug="place.slug"
                :visit="visit"
                @saved="onSaved"
                @cancel="openVisit = undefined"
              />
              <div v-else class="mt-1 -ml-3 flex">
                <button
                  type="button"
                  class="btn btn-ghost btn-sm"
                  :aria-label="`Edit ${visit.name}`"
                  @click="openVisit = visit.id"
                >
                  Edit
                </button>
                <button
                  type="button"
                  class="btn btn-ghost btn-sm text-error"
                  :aria-label="`Delete ${visit.name}`"
                  @click="confirmDelete(visit)"
                >
                  Delete
                </button>
              </div>
            </template>
          </PlaceVisitList>
        </section>
      </div>
      <div class="h-80 overflow-hidden rounded-box border border-base-300 lg:sticky lg:top-6 lg:h-[calc(100dvh-7rem)]">
        <ClientOnly>
          <AppMap :points="points" />
        </ClientOnly>
      </div>
    </div>

    <dialog
      ref="dialog"
      class="modal"
      aria-labelledby="delete-title"
    >
      <div class="modal-box space-y-4">
        <h2 id="delete-title" class="text-xl font-bold break-words">
          Delete {{ removing === "place" ? place?.name : removing?.name }}?
        </h2>
        <p>{{ removing === "place" ? "This also deletes its visits and notes." : "This deletes the visit and its notes." }} You can't undo it.</p>
        <p
          v-if="deleteError"
          role="alert"
          class="text-error"
        >
          {{ deleteError }}
        </p>
        <div class="flex justify-end gap-2">
          <button
            type="button"
            class="btn"
            :disabled="deleting"
            @click="dialog?.close()"
          >
            Cancel
          </button>
          <button
            type="button"
            class="btn btn-error"
            :disabled="deleting"
            @click="remove"
          >
            Delete
          </button>
        </div>
      </div>
    </dialog>
  </div>
</template>
