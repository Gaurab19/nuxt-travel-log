<script setup lang="ts">
import type { Visit } from "~~/lib/types";
import type { FetchError } from "ofetch";

import { toTypedSchema } from "@vee-validate/zod";
import { VisitInsertSchema } from "~~/lib/db/schema/location-log";

const props = defineProps<{ slug: string; visit?: Visit }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const { handleSubmit, errors, setErrors, isSubmitting } = useForm({
  validationSchema: toTypedSchema(VisitInsertSchema),
  initialValues: {
    name: props.visit?.name ?? "",
    description: props.visit?.description ?? "",
    startDate: props.visit?.startDate ?? "",
    endDate: props.visit?.endDate ?? "",
  },
});

const submitError = ref("");
const submit = handleSubmit(async (body) => {
  submitError.value = "";
  const path = `/api/location/${props.slug}/visits`;
  try {
    await $fetch(props.visit ? `${path}/${props.visit.id}` : path, { method: props.visit ? "PUT" : "POST", body });
    emit("saved");
  }
  catch (error) {
    const { data, statusMessage } = error as FetchError;
    if (data?.data)
      setErrors(data.data);
    submitError.value = data?.statusMessage || statusMessage || "That didn't save. Check your connection and try again.";
  }
});
</script>

<template>
  <form
    class="flex flex-col gap-4 rounded-box bg-base-200 p-4"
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
      label="Title"
      name="name"
      :error="errors.name"
      :disabled="isSubmitting"
    />
    <div class="grid gap-3 sm:grid-cols-2">
      <AppFormField
        label="First day"
        type="date"
        name="startDate"
        :error="errors.startDate"
        :disabled="isSubmitting"
      />
      <AppFormField
        label="Last day"
        type="date"
        name="endDate"
        :error="errors.endDate"
        :disabled="isSubmitting"
      />
    </div>
    <AppFormField
      label="What happened?"
      type="textarea"
      name="description"
      :error="errors.description"
      :disabled="isSubmitting"
    />
    <div class="flex gap-3">
      <button
        class="btn btn-primary"
        type="submit"
        :disabled="isSubmitting"
      >
        <span v-if="isSubmitting" class="loading loading-spinner loading-sm" />
        {{ visit ? "Save changes" : "Add visit" }}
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
</template>
