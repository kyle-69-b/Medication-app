<template>
  <div id="app">
    <Navigation />
    <div class="app-layout">
      <Sidebar />
      <main class="main-content">
        <router-view />
      </main>
    </div>
    <Notifications />
  </div>
</template>

<script>
import Navigation from '@/components/common/Navigation.vue'
import Sidebar from '@/components/common/Sidebar.vue'
import Notifications from '@/components/common/Notifications.vue'

export default {
  name: 'App',
  components: {
    Navigation,
    Sidebar,
    Notifications
  }
}
</script>

<style>
.app-layout {
  display: flex;
  min-height: calc(100vh - 48px);
}

.main-content {
  flex: 1;
  background: var(--pure-white);
  overflow-y: auto;
}
</style>
