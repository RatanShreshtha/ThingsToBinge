<script setup lang="ts">
import useContent from '~~/composables/useContent';
import useSuggestion from '~~/composables/useSuggestion';

definePageMeta({
  middleware: ['validate-type', 'validate-genre']
});

const route = useRoute();
const { genre, type } = route.params as { genre: string; type: string };

const id = await useSuggestion(genre, type);
const content = await useContent(type, id);

const sharing = ref(false);
</script>

<template>
  <section class="hero-body">
    <div class="container is-fluid has-text-centered">
      <h1 class="title is-1">{{ genre }} {{ type }}</h1>
      <p class="subtitle is-3">This is our suggestion for {{ genre.toLocaleLowerCase() }} {{ type }} to binge on.</p>
      <hr />

      <LazyShareModal v-if="sharing" :content="content" :type="type" @close="sharing = false" />

      <ContentCard :content="content">
        <template #footer>
          <ContentCardFooter @share="sharing = true" />
        </template>
      </ContentCard>
    </div>
  </section>
</template>
