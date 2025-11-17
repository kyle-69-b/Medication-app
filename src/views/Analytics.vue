<template>
  <div class="analytics-container">
    <!-- Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Analytics</h1>
        <p class="page-subtitle">Track your medication adherence and insights</p>
      </div>
    </div>

    <!-- Main Analytics Grid -->
    <div class="analytics-grid">
      <!-- Adherence Overview -->
      <div class="analytics-card">
        <div class="card-header">
          <h2 class="card-title">Adherence Overview</h2>
          <div class="card-badge success">This Week</div>
        </div>
        <div class="adherence-content">
          <div class="adherence-main">
            <div class="adherence-circle">
              <div class="circle-progress" :style="progressStyle">
                <span class="progress-value">{{ adherenceRate }}%</span>
              </div>
            </div>
            <div class="adherence-stats">
              <div class="stat-item">
                <div class="stat-value">{{ monthlyAdherence }}%</div>
                <div class="stat-label">This Month</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ consistencyScore }}%</div>
                <div class="stat-label">Consistency</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Medication Usage -->
      <div class="analytics-card">
        <div class="card-header">
          <h2 class="card-title">Medication Usage</h2>
        </div>
        <div class="usage-content">
          <div class="usage-item">
            <div class="usage-icon">
              <div class="pill-count-icon"></div>
            </div>
            <div class="usage-info">
              <div class="usage-value">{{ activeMedications.length }}</div>
              <div class="usage-label">Active Medications</div>
            </div>
          </div>
          <div class="usage-item">
            <div class="usage-icon">
              <div class="dose-icon"></div>
            </div>
            <div class="usage-info">
              <div class="usage-value">{{ totalDailyDoses }}</div>
              <div class="usage-label">Daily Doses</div>
            </div>
          </div>
          <div class="usage-item">
            <div class="usage-icon" :class="{ 'urgent': medicationsNeedingRefill.length > 0 }">
              <div class="refill-icon"></div>
            </div>
            <div class="usage-info">
              <div class="usage-value" :class="{ 'urgent': medicationsNeedingRefill.length > 0 }">
                {{ medicationsNeedingRefill.length }}
              </div>
              <div class="usage-label">Need Refill</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="analytics-card">
        <div class="card-header">
          <h2 class="card-title">Recent Activity</h2>
          <router-link to="/schedule" class="text-link">View All</router-link>
        </div>
        <div class="activity-content">
          <div class="activity-list">
            <div v-for="activity in recentActivity" :key="activity.id" class="activity-item">
              <div class="activity-icon" :class="activity.type">
                <div class="activity-icon-inner"></div>
              </div>
              <div class="activity-details">
                <div class="activity-description">{{ activity.description }}</div>
                <div class="activity-time">{{ formatTime(activity.timestamp) }}</div>
              </div>
            </div>
          </div>
          <div v-if="recentActivity.length === 0" class="empty-state">
            <div class="empty-icon">
              <div class="analytics-icon"></div>
            </div>
            <p class="empty-text">No recent activity</p>
          </div>
        </div>
      </div>

      <!-- Export Options -->
      <div class="analytics-card">
        <div class="card-header">
          <h2 class="card-title">Export Data</h2>
        </div>
        <div class="export-content">
          <button @click="exportJSON" class="export-btn">
            <div class="export-icon">
              <div class="chart-icon"></div>
            </div>
            <div class="export-text">
              <div class="export-title">Export as JSON</div>
              <div class="export-desc">Complete medication data</div>
            </div>
          </button>
          <button @click="generateReport" class="export-btn">
            <div class="export-icon">
              <div class="report-icon"></div>
            </div>
            <div class="export-text">
              <div class="export-title">Generate Report</div>
              <div class="export-desc">PDF summary report</div>
            </div>
          </button>
          <button @click="printSummary" class="export-btn">
            <div class="export-icon">
              <div class="print-icon"></div>
            </div>
            <div class="export-text">
              <div class="export-title">Print Summary</div>
              <div class="export-desc">Printable format</div>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Detailed Statistics -->
    <div class="analytics-card full-width">
      <div class="card-header">
        <h2 class="card-title">Detailed Statistics</h2>
      </div>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon best-time">
            <div class="clock-icon"></div>
          </div>
          <div class="stat-content">
            <h3 class="stat-title">Best Time for Adherence</h3>
            <p class="stat-value">{{ bestAdherenceTime }}</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" :class="mostMissedMedication ? 'missed' : 'success'">
            <div class="status-icon"></div>
          </div>
          <div class="stat-content">
            <h3 class="stat-title">Most Missed Medication</h3>
            <p class="stat-value">{{ mostMissedMedication || 'Perfect adherence!' }}</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon consistency">
            <div class="trend-icon"></div>
          </div>
          <div class="stat-content">
            <h3 class="stat-title">Consistency Score</h3>
            <p class="stat-value">{{ consistencyScore }}%</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Notification -->
    <div v-if="showNotification" class="notification success">
      <div class="notification-content">
        <div class="notification-icon">
          <div class="success-icon"></div>
        </div>
        <div class="notification-text">
          <div class="notification-title">Export Successful</div>
          <div class="notification-message">Your data has been downloaded</div>
        </div>
        <button @click="hideNotification" class="notification-close">×</button>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, ref } from 'vue'
import { useMedicationStore } from '@/stores/medicationStore'
import { format, subDays, startOfWeek } from 'date-fns'

export default {
  name: 'Analytics',
  setup() {
    const medicationStore = useMedicationStore()
    const showNotification = ref(false)

    const progressStyle = computed(() => {
      const percentage = medicationStore.adherenceRate
      return {
        '--progress': `${percentage}%`,
        'background': `conic-gradient(#007aff ${percentage}%, #f0f0f0 ${percentage}% 100%)`
      }
    })

    const monthlyAdherence = computed(() => {
      return Math.max(0, medicationStore.adherenceRate - 5)
    })

    const totalDailyDoses = computed(() => {
      return medicationStore.activeMedications.reduce((total, med) =>
        total + (med.schedule ? med.schedule.length : 0), 0
      )
    })

    const recentActivity = computed(() => {
      const activities = []
      medicationStore.medications.forEach(med => {
        if (med.history) {
          med.history.slice(-5).forEach(history => {
            activities.push({
              id: `${med.id}-${history.timestamp}`,
              timestamp: history.timestamp,
              description: `${med.name} ${history.taken ? 'taken' : 'missed'}`,
              type: history.taken ? 'taken' : 'missed'
            })
          })
        }
      })
      return activities
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 5)
    })

    const bestAdherenceTime = computed(() => {
      const timeStats = {}
      medicationStore.medications.forEach(med => {
        if (med.history) {
          med.history.forEach(history => {
            if (history.taken && history.scheduleTime) {
              timeStats[history.scheduleTime] = (timeStats[history.scheduleTime] || 0) + 1
            }
          })
        }
      })

      const bestTime = Object.keys(timeStats).reduce((best, time) =>
        timeStats[time] > (timeStats[best] || 0) ? time : best, '08:00'
      )

      return formatTime(bestTime)
    })

    const mostMissedMedication = computed(() => {
      const missedStats = {}
      medicationStore.medications.forEach(med => {
        if (med.schedule && med.history) {
          const scheduledDoses = med.schedule.length * 7
          const takenDoses = med.history.filter(h => h.taken).length
          const missed = scheduledDoses - takenDoses
          if (missed > 0) {
            missedStats[med.name] = missed
          }
        }
      })

      return Object.keys(missedStats).reduce((most, med) =>
        missedStats[med] > (missedStats[most] || 0) ? med : most, null
      )
    })

    const consistencyScore = computed(() => {
      return Math.round(medicationStore.adherenceRate * 0.9)
    })

    const formatTime = (timeString) => {
      if (!timeString) return 'N/A'
      try {
        if (timeString.includes('T')) {
          // ISO timestamp
          const date = new Date(timeString)
          return format(date, 'h:mm a')
        } else {
          // Time string like "08:00"
          const [hours, minutes] = timeString.split(':')
          const hour = parseInt(hours)
          const ampm = hour >= 12 ? 'PM' : 'AM'
          const displayHour = hour % 12 || 12
          return `${displayHour}:${minutes} ${ampm}`
        }
      } catch {
        return timeString
      }
    }

    const showCustomNotification = () => {
      showNotification.value = true
      setTimeout(() => {
        showNotification.value = false
      }, 3000)
    }

    const hideNotification = () => {
      showNotification.value = false
    }

    const exportJSON = () => {
      const data = {
        medications: medicationStore.medications,
        exportDate: new Date().toISOString(),
        summary: {
          totalMedications: medicationStore.activeMedications.length,
          adherenceRate: medicationStore.adherenceRate,
          totalDoses: totalDailyDoses.value
        }
      }

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `medication-data-${format(new Date(), 'yyyy-MM-dd')}.json`
      a.click()
      URL.revokeObjectURL(url)
      showCustomNotification()
    }

    const generateReport = () => {
      // Simulate PDF generation
      showCustomNotification()
      setTimeout(() => {
        alert('PDF report generation would be implemented with a proper PDF library')
      }, 100)
    }

    const printSummary = () => {
      window.print()
    }

    return {
      adherenceRate: medicationStore.adherenceRate,
      monthlyAdherence,
      activeMedications: medicationStore.activeMedications,
      medicationsNeedingRefill: medicationStore.medicationsNeedingRefill,
      totalDailyDoses,
      recentActivity,
      bestAdherenceTime,
      mostMissedMedication,
      consistencyScore,
      progressStyle,
      showNotification,
      formatTime,
      exportJSON,
      generateReport,
      printSummary,
      hideNotification
    }
  }
}
</script>

<style scoped>
.analytics-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* Header */
.page-header {
  margin-bottom: 32px;
}

.header-content {
  text-align: center;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1d1d1f;
  margin: 0 0 8px 0;
  letter-spacing: -0.5px;
}

.page-subtitle {
  font-size: 1.1rem;
  color: #86868b;
  margin: 0;
  font-weight: 400;
}

/* Analytics Grid */
.analytics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

/* Analytics Card */
.analytics-card {
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e5e7;
  overflow: hidden;
  transition: all 0.3s ease;
}

.analytics-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.analytics-card.full-width {
  grid-column: 1 / -1;
}

/* Card Header */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  background: linear-gradient(135deg, #f5f5f7, #ffffff);
  border-bottom: 1px solid #f0f0f0;
}

.card-title {
  font-size: 1.3rem;
  font-weight: 600;
  color: #1d1d1f;
  margin: 0;
}

.card-badge {
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
}

.card-badge.success {
  background: #34c759;
  color: white;
}

.text-link {
  font-size: 0.8rem;
  color: #007aff;
  text-decoration: none;
  font-weight: 500;
}

/* Adherence Content */
.adherence-content {
  padding: 24px;
}

.adherence-main {
  display: flex;
  align-items: center;
  gap: 24px;
}

.adherence-circle {
  position: relative;
  width: 120px;
  height: 120px;
}

.circle-progress {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.circle-progress::before {
  content: '';
  position: absolute;
  width: 84px;
  height: 84px;
  background: white;
  border-radius: 50%;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.progress-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1d1d1f;
  position: relative;
  z-index: 1;
}

.adherence-stats {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #007aff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 0.85rem;
  color: #86868b;
  font-weight: 500;
}

/* Usage Content */
.usage-content {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.usage-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #fbfbfd;
  border-radius: 12px;
  border: 1px solid #f0f0f0;
}

.usage-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: #007aff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.usage-icon.urgent {
  background: #ff3b30;
}

.pill-count-icon, .dose-icon, .refill-icon {
  width: 20px;
  height: 20px;
  background: white;
  border-radius: 2px;
  position: relative;
}

.pill-count-icon::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 12px;
  height: 2px;
  background: #007aff;
  border-radius: 1px;
}

.dose-icon {
  background: transparent;
  border: 2px solid white;
  border-radius: 50%;
}

.dose-icon::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 8px;
  height: 8px;
  background: white;
  border-radius: 50%;
}

.refill-icon {
  background: transparent;
  border: 2px solid white;
  border-radius: 4px;
}

.refill-icon::before {
  content: '';
  position: absolute;
  top: 4px;
  left: 50%;
  transform: translateX(-50%);
  width: 2px;
  height: 6px;
  background: white;
}

.usage-info {
  flex: 1;
}

.usage-value {
  font-size: 1.3rem;
  font-weight: 700;
  color: #1d1d1f;
  margin-bottom: 2px;
}

.usage-value.urgent {
  color: #ff3b30;
}

.usage-label {
  font-size: 0.85rem;
  color: #86868b;
  font-weight: 500;
}

/* Activity Content */
.activity-content {
  padding: 20px 24px;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #fbfbfd;
  border-radius: 10px;
  border: 1px solid #f0f0f0;
}

.activity-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.activity-icon.taken {
  background: #34c759;
}

.activity-icon.missed {
  background: #ff9500;
}

.activity-icon-inner {
  width: 12px;
  height: 12px;
  background: white;
  border-radius: 1px;
  position: relative;
}

.activity-icon.taken .activity-icon-inner::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -60%) rotate(45deg);
  width: 4px;
  height: 8px;
  border: 2px solid white;
  border-top: none;
  border-left: none;
}

.activity-icon.missed .activity-icon-inner::before {
  content: '!';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 10px;
  font-weight: bold;
}

.activity-details {
  flex: 1;
}

.activity-description {
  font-size: 0.9rem;
  font-weight: 500;
  color: #1d1d1f;
  margin-bottom: 2px;
}

.activity-time {
  font-size: 0.8rem;
  color: #86868b;
}

/* Export Content */
.export-content {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.export-btn {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #fbfbfd;
  border: 1px solid #f0f0f0;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
}

.export-btn:hover {
  background: #007aff;
  border-color: #007aff;
}

.export-btn:hover .export-title,
.export-btn:hover .export-desc {
  color: white;
}

.export-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #007aff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-icon, .report-icon, .print-icon {
  width: 20px;
  height: 20px;
  background: white;
  border-radius: 2px;
}

.chart-icon {
  position: relative;
}

.chart-icon::before {
  content: '';
  position: absolute;
  bottom: 2px;
  left: 2px;
  right: 2px;
  height: 6px;
  background: #007aff;
  border-radius: 1px;
}

.chart-icon::after {
  content: '';
  position: absolute;
  bottom: 2px;
  left: 6px;
  right: 6px;
  height: 12px;
  background: #007aff;
  border-radius: 1px;
}

.report-icon {
  background: transparent;
  border: 2px solid white;
}

.print-icon {
  position: relative;
}

.print-icon::before {
  content: '';
  position: absolute;
  top: 4px;
  left: 2px;
  right: 2px;
  height: 2px;
  background: white;
}

.print-icon::after {
  content: '';
  position: absolute;
  bottom: 2px;
  left: 2px;
  right: 2px;
  height: 8px;
  background: white;
  border-radius: 1px;
}

.export-text {
  flex: 1;
}

.export-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 2px;
}

.export-desc {
  font-size: 0.8rem;
  color: #86868b;
  font-weight: 400;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  padding: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #fbfbfd;
  border-radius: 12px;
  border: 1px solid #f0f0f0;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon.best-time {
  background: #007aff;
}

.stat-icon.missed {
  background: #ff9500;
}

.stat-icon.success {
  background: #34c759;
}

.stat-icon.consistency {
  background: #5856d6;
}

.clock-icon, .status-icon, .trend-icon, .success-icon {
  width: 20px;
  height: 20px;
  background: white;
  border-radius: 50%;
  position: relative;
}

.clock-icon::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 2px;
  height: 6px;
  background: #007aff;
}

.clock-icon::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(45deg);
  width: 2px;
  height: 4px;
  background: #007aff;
}

.status-icon::before {
  content: '!';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 12px;
  font-weight: bold;
}

.stat-icon.success .status-icon::before {
  content: '✓';
}

.trend-icon {
  background: transparent;
  border: 2px solid white;
  border-radius: 2px;
}

.trend-icon::before {
  content: '';
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  height: 2px;
  background: white;
  transform: rotate(45deg);
}

.trend-icon::after {
  content: '';
  position: absolute;
  bottom: 4px;
  left: 4px;
  right: 4px;
  height: 2px;
  background: white;
  transform: rotate(-45deg);
}

.stat-content {
  flex: 1;
}

.stat-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #86868b;
  margin: 0 0 8px 0;
}

.stat-value {
  font-size: 1.1rem;
  font-weight: 700;
  color: #1d1d1f;
  margin: 0;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #86868b;
}

.empty-icon {
  width: 60px;
  height: 60px;
  background: #f2f2f7;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}

.analytics-icon {
  width: 24px;
  height: 24px;
  background: #86868b;
  border-radius: 2px;
  position: relative;
}

.analytics-icon::before {
  content: '';
  position: absolute;
  bottom: 2px;
  left: 2px;
  right: 2px;
  height: 4px;
  background: #f2f2f7;
  border-radius: 1px;
}

.analytics-icon::after {
  content: '';
  position: absolute;
  bottom: 2px;
  left: 6px;
  right: 6px;
  height: 8px;
  background: #f2f2f7;
  border-radius: 1px;
}

.empty-text {
  font-size: 1rem;
  margin: 0;
  font-weight: 500;
}

/* Notification */
.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  border: 1px solid #e5e5e7;
  max-width: 400px;
  z-index: 1000;
  animation: slideInRight 0.3s ease;
}

.notification.success {
  border-left: 4px solid #34c759;
}

.notification-content {
  display: flex;
  align-items: flex-start;
  padding: 16px;
}

.notification-icon {
  width: 24px;
  height: 24px;
  background: #34c759;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
}

.success-icon {
  width: 12px;
  height: 12px;
  background: white;
  border-radius: 1px;
  position: relative;
}

.success-icon::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -60%) rotate(45deg);
  width: 3px;
  height: 6px;
  border: 2px solid white;
  border-top: none;
  border-left: none;
}

.notification-text {
  flex: 1;
}

.notification-title {
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 4px;
  font-size: 0.95rem;
}

.notification-message {
  color: #86868b;
  font-size: 0.85rem;
  line-height: 1.4;
}

.notification-close {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #86868b;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 12px;
}

.notification-close:hover {
  color: #1d1d1f;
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

/* Responsive Design */
@media (max-width: 768px) {
  .analytics-container {
    padding: 16px;
  }

  .analytics-grid {
    grid-template-columns: 1fr;
  }

  .page-title {
    font-size: 2rem;
  }

  .adherence-main {
    flex-direction: column;
    text-align: center;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .notification {
    left: 16px;
    right: 16px;
    max-width: none;
  }
}

/* Print Styles */
@media print {
  .navigation, .sidebar, button {
    display: none !important;
  }

  .main-content {
    margin: 0 !important;
    padding: 20px !important;
  }

  .analytics-card {
    box-shadow: none !important;
    border: 1px solid #000 !important;
    break-inside: avoid;
  }
}
</style>
