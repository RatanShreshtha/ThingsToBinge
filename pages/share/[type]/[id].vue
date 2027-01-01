<script setup lang="ts">
import type { Content } from '~~/types/portal';

definePageMeta({
  middleware: ['validate-type']
});

const route = useRoute();
const { id, type } = route.params as { id: string; type: string };

// Rendered on the server with the default region, so that link previews have a title and poster.
const { data: content, error } = await useAsyncData(`share-${type}-${id}`, () =>
  $fetch<Content>(`/api/content/${type}/${id}`)
);

if (error.value) {
  throw createError({ statusCode: error.value.statusCode, statusMessage: 'Could not load this title', fatal: true });
}

useSeoMeta({
  title: () => `${content.value?.title} | ThingsToBinge`,
  ogTitle: () => content.value?.title,
  description: () => content.value?.overview,
  ogDescription: () => content.value?.overview,
  ogImage: () => content.value?.posterUrl ?? undefined,
  twitterCard: 'summary_large_image'
});

// Then switch to the viewer's own region and language.
onMounted(async () => {
  try {
    content.value = await useContent(type, id);
  } catch {
    // The server-rendered title is still good.
  }
});
</script>

<template>
  <section class="hero-body">
    <div class="container is-fluid has-text-centered">
      <h1 class="title is-1">Shared To You</h1>
      <p class="subtitle is-3">This is a suggestion for you to binge on by someone.</p>
      <hr />

      <ContentCard v-if="content" :content="content" />
    </div>
  </section>
</template>
