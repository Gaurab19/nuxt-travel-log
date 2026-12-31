<script setup lang="ts">
const props = withDefaults(defineProps<{
  label: string;
  type?: "text" | "number" | "date" | "textarea";
  name: string;
  error?: string;
  disabled?: boolean;
}>(), { type: "text" });

const id = useId();
</script>

<template>
  <div>
    <label :for="id" class="mb-1 block font-medium">{{ props.label }}</label>
    <Field
      :id="id"
      :as="props.type === 'textarea' ? 'textarea' : 'input'"
      :type="props.type === 'textarea' ? undefined : props.type"
      :step="props.type === 'number' ? 'any' : undefined"
      class="w-full"
      :name="props.name"
      :class="[props.type === 'textarea' ? 'textarea' : 'input', props.error && (props.type === 'textarea' ? 'textarea-error' : 'input-error')]"
      :disabled="props.disabled"
      :aria-invalid="!!props.error"
      :aria-describedby="props.error ? `${id}-error` : undefined"
    />
    <p
      v-if="props.error"
      :id="`${id}-error`"
      class="mt-1 text-sm text-error"
    >
      {{ props.error }}
    </p>
  </div>
</template>
