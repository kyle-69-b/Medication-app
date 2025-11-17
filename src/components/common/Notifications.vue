<template>
  <div class="notification-container">
    <div
      v-for="notification in notifications"
      :key="notification.id"
      :class="['notification', `notification-${notification.type}`]"
    >
      <div class="notification-content">
        <div class="text-sm font-medium">{{ notification.message }}</div>
        <div class="text-xs text-tertiary mt-1">
          {{ formatTime(notification.timestamp) }}
        </div>
      </div>
      <button
        @click="clearNotification(notification.id)"
        class="notification-close"
      >
        <img src="@/assets/icons/close.svg" alt="Close" class="icon-sm">
      </button>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import { useMedicationStore } from '@/stores/medicationStore'
import { format } from 'date-fns'

export default {
  name: 'Notifications',
  setup() {
    const medicationStore = useMedicationStore()

    const formatTime = (timestamp) => {
      return format(new Date(timestamp), 'h:mm a')
    }

    return {
      notifications: computed(() => medicationStore.notifications),
      clearNotification: medicationStore.clearNotification,
      formatTime
    }
  }
}
</script>

<style scoped>
.notification-container {
  position: fixed;
  top: 80px;
  right: var(--spacing-xl);
  z-index: 1000;
  max-width: 400px;
}

.notification {
  background: var(--pure-white);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-sm);
  box-shadow: var(--shadow-medium);
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-sm);
  animation: slideInRight 0.3s ease;
}

.notification-success {
  border-left: 4px solid var(--system-green);
}

.notification-warning {
  border-left: 4px solid var(--system-orange);
}

.notification-error {
  border-left: 4px solid var(--system-red);
}

.notification-info {
  border-left: 4px solid var(--system-blue);
}

.notification-content {
  flex: 1;
}

.notification-close {
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  padding: 4px;
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.mt-1 {
  margin-top: 4px;
}
</style>
