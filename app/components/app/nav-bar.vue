<template>
  <header class="flex min-h-16 items-center justify-between gap-3 border-b border-base-300 bg-base-100 px-4">
    <NuxtLink to="/" class="flex items-center gap-2 text-lg font-bold">
      <PlacePin class="w-5 text-accent" />
      DestinationTracker
    </NuxtLink>
    <div class="flex items-center gap-2">
      <AppThemeToggle />
      <AuthButton />
    </div>
  </header>
</template>
