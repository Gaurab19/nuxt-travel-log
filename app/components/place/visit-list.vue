<script setup lang="ts">
import type { Visit } from "~~/lib/types";

import { formatVisitDates } from "~~/lib/places";

defineProps<{ visits: Visit[] }>();
</script>

<template>
  <ol v-if="visits.length" class="space-y-4 border-l-2 border-primary pl-4">
    <li v-for="visit in visits" :key="visit.id">
      <p class="text-sm">
        {{ formatVisitDates(visit) }}
      </p>
      <p class="font-semibold break-words">
        {{ visit.name }}
      </p>
      <p v-if="visit.description" class="whitespace-pre-line break-words">
        {{ visit.description }}
      </p>
      <slot :visit="visit" />
    </li>
  </ol>
</template>
