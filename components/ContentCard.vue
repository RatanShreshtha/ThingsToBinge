<script setup lang="ts">
import type { Content } from '~~/types/portal';

const props = defineProps<{ content: Content }>();

const details = computed(() =>
  [
    ['Genres', props.content.genres],
    ['Spoken Languages', props.content.spokenLanguages],
    ['Cast', props.content.cast],
    ['Writers', props.content.writers],
    ['Directors', props.content.directors],
    ['Production Companies', props.content.productionCompanies]
  ].filter(([, value]) => value)
);

const facts = computed(() =>
  [
    ['Runtime', props.content.runtime],
    ['Ratings', props.content.rating],
    ['Total Votes', props.content.voteCount],
    ['Budget', props.content.budget],
    ['Revenue', props.content.revenue],
    ['Release Date', props.content.releaseDate]
  ].filter(([, value]) => value !== '')
);
</script>

<template>
  <article class="card has-text-left">
    <section class="card-content">
      <div class="columns is-multiline">
        <div class="column is-full">
          <p class="title">
            {{ content.title }}
            <span v-if="content.originalTitle">({{ content.originalTitle }})</span>
          </p>
          <p v-if="content.tagline" class="subtitle">
            {{ content.tagline }}
          </p>
        </div>

        <div v-if="content.posterUrl" class="column is-one-third">
          <figure class="image is-2by3">
            <img :src="content.posterUrl" :alt="content.title" />
          </figure>
        </div>

        <div class="column">
          <div class="block">
            <p><strong>Overview:</strong> {{ content.overview }}</p>
          </div>
          <div class="block">
            <p v-for="[label, value] in details" :key="label">
              <strong>{{ label }}:</strong> {{ value }}
            </p>
          </div>

          <div class="block">
            <p v-for="[label, value] in facts" :key="label">
              <strong>{{ label }}:</strong> {{ value }}
            </p>
          </div>

          <div v-if="content.watchProviders.length" class="block">
            <p><strong>Available On:</strong></p>
            <p class="is-size-7">Data by <a href="https://www.justwatch.com" target="_blank">JustWatch</a></p>

            <template v-for="{ kind, providers } in content.watchProviders" :key="kind">
              <p>
                <strong>{{ kind }}</strong>
              </p>

              <nav class="level is-mobile">
                <div class="level-left">
                  <a
                    v-for="provider in providers"
                    :key="`${kind}-${provider.id}`"
                    class="level-item"
                    :title="provider.name"
                  >
                    <figure v-if="provider.logoUrl" class="image is-32x32">
                      <img :src="provider.logoUrl" :alt="provider.name" />
                    </figure>
                    <span v-else>{{ provider.name }}</span>
                  </a>
                </div>
              </nav>
            </template>
          </div>
        </div>
      </div>
    </section>
    <slot name="footer"></slot>
  </article>
</template>
