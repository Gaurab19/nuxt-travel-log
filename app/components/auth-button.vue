<script lang="ts" setup>
import { useAuthStore } from "~~/stores/auth";

defineProps<{
  /** Full-width buttons for the home page. The menu bar shows icons. */
  large?: boolean;
}>();

const authStore = useAuthStore();
const activeProvider = ref<string>();

const providers = [
  { name: "github", label: "GitHub", icon: "tabler:brand-github" },
  { name: "google", label: "Google", icon: "tabler:brand-google" },
];

async function signIn(provider: string) {
  if (activeProvider.value)
    return;
  activeProvider.value = provider;
  try {
    await authStore.signIn(provider);
  }
  finally {
    activeProvider.value = undefined;
  }
}
</script>

<template>
  <ClientOnly>
    <div v-if="authStore.user" class="dropdown dropdown-end">
      <button
        type="button"
        class="btn btn-ghost"
        aria-haspopup="true"
      >
        <img
          v-if="authStore.user.image"
          :src="authStore.user.image"
          alt=""
          class="size-7 rounded-full object-cover"
        >
        <span class="max-w-32 truncate">{{ authStore.user.name }}</span>
      </button>
      <ul tabindex="0" class="menu dropdown-content z-10 mt-1 w-48 rounded-box border border-base-300 bg-base-100 p-2 shadow-md">
        <li>
          <NuxtLink to="/dashboard">
            <Icon name="tabler:map-2" size="20" />
            My places
          </NuxtLink>
        </li>
        <li>
          <NuxtLink to="/sign-out">
            <Icon name="tabler:logout-2" size="20" />
            Sign out
          </NuxtLink>
        </li>
      </ul>
    </div>
    <div v-else class="flex flex-wrap gap-2">
      <button
        v-for="provider in providers"
        :key="provider.name"
        type="button"
        class="btn"
        :class="large ? '' : 'btn-ghost btn-circle'"
        :aria-label="`Sign in with ${provider.label}`"
        :title="`Sign in with ${provider.label}`"
        :disabled="authStore.loading || !!activeProvider"
        @click="signIn(provider.name)"
      >
        <span v-if="activeProvider === provider.name" class="loading loading-spinner loading-sm" />
        <Icon
          v-else
          :name="provider.icon"
          size="22"
        />
        <template v-if="large">
          Sign in with {{ provider.label }}
        </template>
      </button>
    </div>
  </ClientOnly>
</template>
