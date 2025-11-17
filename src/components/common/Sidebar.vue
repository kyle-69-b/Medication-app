<template>
  <aside class="sidebar">
    <!-- Quick Actions -->
    <div class="sidebar-section">
      <h3 class="sidebar-title">Quick Actions</h3>
      <div class="sidebar-actions">
        <button @click="addMedication" class="sidebar-btn">
          <div class="sidebar-icon">
            <div class="add-sidebar-icon"></div>
          </div>
          <span class="sidebar-btn-text">Add Medication</span>
        </button>
        <button @click="checkInteractions" class="sidebar-btn">
          <div class="sidebar-icon">
            <div class="interaction-sidebar-icon"></div>
          </div>
          <span class="sidebar-btn-text">Check Interactions</span>
        </button>
      </div>
    </div>

    <!-- Today's Overview -->
    <div class="sidebar-section">
      <h3 class="sidebar-title">Today's Overview</h3>
      <div class="sidebar-stats">
        <div class="stat-item">
          <span class="stat-label">Due Today</span>
          <span class="stat-value">{{ medicationsDueToday.length }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Adherence</span>
          <span class="stat-value">{{ adherenceRate }}%</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Need Refill</span>
          <span class="stat-value">{{ medicationsNeedingRefill.length }}</span>
        </div>
      </div>
    </div>

    <!-- Upcoming Medications -->
    <div class="sidebar-section">
      <h3 class="sidebar-title">Upcoming</h3>
      <div class="upcoming-list">
        <div v-for="med in nextMedications" :key="med.id" class="upcoming-item">
          <div class="upcoming-info">
            <span class="med-name">{{ med.name }}</span>
            <span class="med-time">{{ getNextTime(med) }}</span>
          </div>
          <div class="upcoming-status" :class="getStatusClass(med)"></div>
        </div>
        <div v-if="nextMedications.length === 0" class="upcoming-empty">
          No upcoming medications
        </div>
      </div>
    </div>
  </aside>
</template>

<script>
import { computed } from 'vue'
import { useMedicationStore } from '@/stores/medicationStore'
import { useRouter } from 'vue-router'
import { formatTime } from '@/utils/helpers'

export default {
  name: 'Sidebar',
  setup() {
    const medicationStore = useMedicationStore()
    const router = useRouter()

    const nextMedications = computed(() => {
      return medicationStore.medicationsDueToday.slice(0, 3)
    })

    const getNextTime = (medication) => {
      const today = new Date().toDateString()
      const nextTime = medication.schedule.find(time => {
        const scheduledTime = new Date(`${today} ${time}`)
        return scheduledTime > new Date()
      })
      return nextTime ? formatTime(nextTime) : 'Completed'
    }

    const getStatusClass = (medication) => {
      if (medication.pillsRemaining <= 3) return 'status-urgent'
      if (medication.pillsRemaining <= 7) return 'status-warning'
      return 'status-ok'
    }

    const addMedication = () => {
      router.push('/medications?action=add')
    }

    const checkInteractions = () => {
      if (medicationStore.activeMedications.length < 2) {
        medicationStore.addNotification('Add at least 2 medications to check interactions', 'warning')
        return
      }
      medicationStore.addNotification('Interaction check completed', 'info')
    }

    return {
      medicationsDueToday: medicationStore.medicationsDueToday,
      adherenceRate: medicationStore.adherenceRate,
      medicationsNeedingRefill: medicationStore.medicationsNeedingRefill,
      nextMedications,
      getNextTime,
      getStatusClass,
      addMedication,
      checkInteractions
    }
  }
}
</script>

<style scoped>
.sidebar {
  width: 280px;
  background: #ffffff;
  border-right: 1px solid #e5e5e7;
  padding: 24px;
  overflow-y: auto;
  flex-shrink: 0;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.04);
}

.sidebar-section {
  margin-bottom: 32px;
}

.sidebar-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
  letter-spacing: -0.2px;
}

/* Quick Actions */
.sidebar-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sidebar-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #f0f0f0;
  border-radius: 12px;
  background: #fbfbfd;
  color: #1d1d1f;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sidebar-btn:hover {
  border-color: #007aff;
  background: #007aff;
  color: white;
  transform: translateY(-1px);
}

.sidebar-btn:hover .sidebar-icon {
  background: rgba(255, 255, 255, 0.2);
}

.sidebar-btn:hover .add-sidebar-icon::before,
.sidebar-btn:hover .add-sidebar-icon::after,
.sidebar-btn:hover .interaction-sidebar-icon::before {
  background: white;
}

.sidebar-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #007aff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.sidebar-btn:nth-child(2) .sidebar-icon {
  background: #ff9500;
}

.add-sidebar-icon, .interaction-sidebar-icon {
  width: 16px;
  height: 16px;
  position: relative;
}

.add-sidebar-icon::before, .add-sidebar-icon::after {
  content: '';
  position: absolute;
  background: white;
  border-radius: 1px;
}

.add-sidebar-icon::before {
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 2px;
  height: 10px;
}

.add-sidebar-icon::after {
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 10px;
  height: 2px;
}

.interaction-sidebar-icon {
  background: white;
  border-radius: 2px;
}

.interaction-sidebar-icon::before {
  content: '!';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #ff9500;
  font-size: 10px;
  font-weight: bold;
}

.sidebar-btn:hover .interaction-sidebar-icon::before {
  color: #ff9500;
}

.sidebar-btn-text {
  font-weight: 500;
}

/* Stats */
.sidebar-stats {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f8f8f8;
}

.stat-item:last-child {
  border-bottom: none;
}

.stat-label {
  font-size: 0.9rem;
  color: #86868b;
  font-weight: 500;
}

.stat-value {
  font-size: 1rem;
  font-weight: 600;
  color: #1d1d1f;
}

/* Upcoming List */
.upcoming-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.upcoming-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f8f8f8;
  transition: all 0.2s ease;
}

.upcoming-item:hover {
  background: #fbfbfd;
  margin: 0 -12px;
  padding: 12px;
  border-radius: 8px;
  border-bottom-color: transparent;
}

.upcoming-item:last-child {
  border-bottom: none;
}

.upcoming-info {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.med-name {
  font-size: 0.9rem;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 4px;
  line-height: 1.2;
}

.med-time {
  font-size: 0.8rem;
  color: #86868b;
  font-weight: 500;
}

.upcoming-status {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
  margin-left: 12px;
}

.status-ok {
  background: #34c759;
}

.status-warning {
  background: #ff9500;
}

.status-urgent {
  background: #ff3b30;
}

.upcoming-empty {
  font-size: 0.9rem;
  color: #86868b;
  text-align: center;
  padding: 24px 0;
  font-style: italic;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .sidebar {
    display: none;
  }
}

/* Scrollbar Styling */
.sidebar::-webkit-scrollbar {
  width: 4px;
}

.sidebar::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 2px;
}

.sidebar::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 2px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
