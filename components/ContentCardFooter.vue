<script setup>
defineEmits(['share']);

const handleRefresh = () => {
  reloadNuxtApp({ ttl: 1000 });
};
</script>

<template>
  <footer class="card-footer">
    <a href="#" class="card-footer-item" @click.prevent="handleRefresh()">
      <span class="icon-text">
        <span class="icon">
          <i class="fa-solid fa-rotate"></i>
        </span>
        <span>Refresh</span>
      </span>
    </a>
    <a href="#" class="card-footer-item" @click.prevent="$emit('share')">
      <span class="icon-text">
        <span class="icon">
          <i class="fa-solid fa-share"></i>
        </span>
        <span>Share</span>
      </span>
    </a>
  </footer>
</template>
