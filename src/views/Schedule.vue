<template>
  <div class="schedule-container">
    <!-- Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Schedule</h1>
        <p class="page-subtitle">Weekly medication schedule</p>
      </div>
      <div class="calendar-controls">
        <button @click="previousWeek" class="nav-btn">
          <span class="nav-icon">‹</span>
        </button>
        <div class="current-week">{{ currentWeekRange }}</div>
        <button @click="nextWeek" class="nav-btn">
          <span class="nav-icon">›</span>
        </button>
        <button @click="goToToday" class="today-btn">Today</button>
      </div>
    </div>

    <!-- Calendar Grid -->
    <div class="calendar-grid">
      <!-- Week Days Header -->
      <div class="week-header">
        <div class="time-label-header">Time</div>
        <div
          v-for="day in weekDays"
          :key="day.date"
          class="day-header"
          :class="{ 'today': day.isToday }"
        >
          <div class="day-name">{{ day.name }}</div>
          <div class="day-date">{{ day.date.split('-')[2] }}</div>
          <div class="med-count" v-if="getDayMedicationCount(day.date) > 0">
            {{ getDayMedicationCount(day.date) }}
          </div>
        </div>
      </div>

      <!-- Time Slots -->
      <div
        v-for="timeSlot in timeSlots"
        :key="timeSlot.time"
        class="time-row"
        :class="{ 'current-hour': isCurrentHour(timeSlot.time) }"
      >
        <div class="time-label">
          {{ formatTimeLabel(timeSlot.time) }}
        </div>

        <div
          v-for="day in weekDays"
          :key="day.date"
          class="time-cell"
          :class="{ 'today': day.isToday, 'weekend': day.isWeekend }"
        >
          <div
            v-for="medication in getMedicationsAtTime(day.date, timeSlot.time)"
            :key="medication.id"
            class="medication-card"
            :class="getMedicationStatus(medication, day.date, timeSlot.time)"
          >
            <div class="med-content">
              <div class="med-name">{{ medication.name }}</div>
              <div class="med-dosage">{{ medication.dosage }}</div>
              <div class="med-time-info" v-if="!isMedicationTaken(medication, day.date, timeSlot.time) && isToday(new Date(day.date))">
                <span v-if="canTakeMedication(day.date, timeSlot.time)" class="take-available">
                  Take available
                </span>
                <span v-else-if="isUpcomingMedication(day.date, timeSlot.time)" class="take-later">
                  Available in {{ getTimeUntilAvailable(day.date, timeSlot.time) }}
                </span>
                <span v-else class="take-missed">
                  Missed
                </span>
              </div>
            </div>
            <div class="med-actions">
              <div class="status-indicator" :class="getStatusClass(medication, day.date, timeSlot.time)"></div>
              <button
                @click="markAsTaken(medication, timeSlot.time, day.date)"
                class="take-btn"
                :class="{
                  'taken': isMedicationTaken(medication, day.date, timeSlot.time),
                  'available': canTakeMedication(day.date, timeSlot.time),
                  'disabled': !canTakeMedication(day.date, timeSlot.time)
                }"
                :disabled="isMedicationTaken(medication, day.date, timeSlot.time) || !canTakeMedication(day.date, timeSlot.time)"
              >
                <span v-if="isMedicationTaken(medication, day.date, timeSlot.time)" class="btn-icon">✓</span>
                <span v-else-if="canTakeMedication(day.date, timeSlot.time)" class="btn-text">Take</span>
                <span v-else class="btn-text">⌛</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="hasNoMedications" class="empty-state">
      <div class="empty-icon">💊</div>
      <h3 class="empty-title">No medications scheduled</h3>
      <p class="empty-description">Add medications to see your schedule</p>
      <button @click="navigateToMedications" class="btn btn-primary">
        Add Medications
      </button>
    </div>

    <!-- Status Legend -->
    <div v-if="!hasNoMedications" class="status-legend">
      <div class="legend-item">
        <div class="status-dot upcoming"></div>
        <span>Upcoming</span>
      </div>
      <div class="legend-item">
        <div class="status-dot due"></div>
        <span>Due</span>
      </div>
      <div class="legend-item">
        <div class="status-dot taken"></div>
        <span>Taken</span>
      </div>
      <div class="legend-item">
        <div class="status-dot missed"></div>
        <span>Missed</span>
      </div>
    </div>

    <!-- Time Restriction Info -->
    <div v-if="!hasNoMedications" class="restriction-info">
      <div class="info-icon">⏰</div>
      <div class="info-text">
        <strong>Taking Window:</strong> Medications can be taken 30 minutes before scheduled time until the end of the day
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMedicationStore } from '@/stores/medicationStore'
import {
  format,
  addDays,
  startOfWeek,
  endOfWeek,
  isToday,
  isSameDay,
  parseISO,
  isBefore,
  isAfter,
  addWeeks,
  subWeeks,
  addMinutes,
  differenceInMinutes,
  startOfDay,
  endOfDay
} from 'date-fns'

export default {
  name: 'Schedule',
  setup() {
    const medicationStore = useMedicationStore()
    const router = useRouter()

    const currentDate = ref(new Date())

    // Enhanced watch for medication store changes
    watch(() => medicationStore.medications, (newMedications) => {
      console.log('Medications updated in schedule:', newMedications.length)
      currentDate.value = new Date(currentDate.value)
    }, { deep: true })

    // Check if there are no medications
    const hasNoMedications = computed(() => {
      const count = medicationStore.activeMedications.length
      console.log('Active medications count:', count)
      return count === 0
    })

    // Time slots (7 AM to 10 PM, hourly)
    const timeSlots = computed(() => {
      const slots = []
      for (let hour = 7; hour <= 22; hour++) {
        slots.push({
          time: `${hour.toString().padStart(2, '0')}:00`,
          display: format(new Date().setHours(hour, 0, 0, 0), 'h a')
        })
      }
      return slots
    })

    // Week days
    const weekDays = computed(() => {
      const start = startOfWeek(currentDate.value, { weekStartsOn: 1 })
      const days = []

      for (let i = 0; i < 7; i++) {
        const date = addDays(start, i)
        days.push({
          date: format(date, 'yyyy-MM-dd'),
          name: format(date, 'EEE'),
          fullName: format(date, 'EEEE'),
          isToday: isToday(date),
          isWeekend: i === 5 || i === 6
        })
      }

      return days
    })

    // Current week range
    const currentWeekRange = computed(() => {
      const start = startOfWeek(currentDate.value, { weekStartsOn: 1 })
      const end = endOfWeek(currentDate.value, { weekStartsOn: 1 })
      return `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`
    })

    // Fixed: Get medications for specific time and day - ALWAYS return medications if scheduled
    const getMedicationsAtTime = (dateString, time) => {
      const medications = medicationStore.activeMedications.filter(med => {
        // Check if medication has schedule and is active
        if (!med.isActive) return false

        // Check if medication has schedule for this time
        const hasSchedule = med.schedule && Array.isArray(med.schedule) && med.schedule.length > 0
        if (!hasSchedule) return false

        // Check if this time is in the medication's schedule
        const scheduledForTime = med.schedule.includes(time)

        return scheduledForTime
      })

      console.log(`Found ${medications.length} medications for ${dateString} at ${time}`)
      return medications
    }

    // Fixed: Count medications for a specific day
    const getDayMedicationCount = (dateString) => {
      let count = 0
      timeSlots.value.forEach(timeSlot => {
        count += getMedicationsAtTime(dateString, timeSlot.time).length
      })
      return count
    }

    const isMedicationTaken = (medication, dateString, scheduleTime) => {
      if (!medication.history || !Array.isArray(medication.history)) return false

      const targetDate = new Date(dateString)
      const taken = medication.history.some(history => {
        if (!history?.timestamp || !history.taken) return false

        try {
          const historyDate = new Date(history.timestamp)
          const isSameDate = isSameDay(historyDate, targetDate)
          const isSameTime = !scheduleTime || history.scheduleTime === scheduleTime
          return isSameDate && isSameTime && history.taken
        } catch {
          return false
        }
      })

      return taken
    }

    const isCurrentHour = (timeString) => {
      const now = new Date()
      const currentHour = now.getHours().toString().padStart(2, '0') + ':00'
      return timeString === currentHour && weekDays.value.some(day => day.isToday)
    }

    // FIXED: Can only take medication 30 minutes before scheduled time until end of day
    const canTakeMedication = (dateString, timeString) => {
      const now = new Date()
      const [hours, minutes] = timeString.split(':')
      const scheduledTime = new Date(dateString)
      scheduledTime.setHours(parseInt(hours), parseInt(minutes), 0, 0)

      // Calculate 30 minutes before scheduled time
      const earliestTakeTime = addMinutes(scheduledTime, -30)

      // End of the current day
      const endOfToday = endOfDay(new Date(dateString))

      // Can take if:
      // 1. It's today
      // 2. Current time is 30 minutes before scheduled time or later
      // 3. Current time is before end of day
      // 4. Medication hasn't been taken yet
      const isTodayDate = isToday(new Date(dateString))

      return isTodayDate &&
             isAfter(now, earliestTakeTime) &&
             isBefore(now, endOfToday)
    }

    // Check if medication is upcoming (not yet available to take)
    const isUpcomingMedication = (dateString, timeString) => {
      const now = new Date()
      const [hours, minutes] = timeString.split(':')
      const scheduledTime = new Date(dateString)
      scheduledTime.setHours(parseInt(hours), parseInt(minutes), 0, 0)

      const earliestTakeTime = addMinutes(scheduledTime, -30)
      const isTodayDate = isToday(new Date(dateString))

      return isTodayDate && isBefore(now, earliestTakeTime)
    }

    const getTimeUntilAvailable = (dateString, timeString) => {
      const now = new Date()
      const [hours, minutes] = timeString.split(':')
      const scheduledTime = new Date(dateString)
      scheduledTime.setHours(parseInt(hours), parseInt(minutes), 0, 0)

      const earliestTakeTime = addMinutes(scheduledTime, -30)

      if (isBefore(now, earliestTakeTime)) {
        const minutesUntil = differenceInMinutes(earliestTakeTime, now)
        if (minutesUntil < 60) {
          return `${minutesUntil}m`
        } else {
          const hoursUntil = Math.floor(minutesUntil / 60)
          const remainingMinutes = minutesUntil % 60
          return `${hoursUntil}h${remainingMinutes > 0 ? ` ${remainingMinutes}m` : ''}`
        }
      }

      return 'now'
    }

    // FIXED: Medication status logic - always show upcoming medications
    const getMedicationStatus = (medication, dateString, timeString) => {
      // If taken, show as taken
      if (isMedicationTaken(medication, dateString, timeString)) {
        return 'taken'
      }

      const now = new Date()
      const [hours, minutes] = timeString.split(':')
      const slotTime = new Date(dateString)
      slotTime.setHours(parseInt(hours), parseInt(minutes), 0, 0)

      const isTodayDate = isToday(new Date(dateString))
      const endOfToday = endOfDay(new Date(dateString))

      // If it's today and medication can be taken, it's due
      if (isTodayDate && canTakeMedication(dateString, timeString)) {
        return 'due'
      }

      // If it's today and medication is upcoming (not yet available)
      if (isTodayDate && isUpcomingMedication(dateString, timeString)) {
        return 'upcoming'
      }

      // If it's today, time has passed, and not taken, it's missed
      if (isTodayDate && isAfter(now, slotTime) && isBefore(now, endOfToday)) {
        return 'missed'
      }

      // If it's a past day and not taken, it's missed
      if (isBefore(new Date(dateString), startOfDay(new Date())) && !isMedicationTaken(medication, dateString, timeString)) {
        return 'missed'
      }

      // If it's a future day, it's upcoming
      if (isAfter(new Date(dateString), startOfDay(new Date()))) {
        return 'upcoming'
      }

      // Default to due
      return 'due'
    }

    const getStatusClass = (medication, dateString, timeString) => {
      return getMedicationStatus(medication, dateString, timeString)
    }

    const formatTimeLabel = (timeString) => {
      const [hours] = timeString.split(':')
      const hour = parseInt(hours)
      return format(new Date().setHours(hour, 0, 0, 0), 'h a')
    }

    const markAsTaken = async (medication, scheduleTime, dateString) => {
      if (!canTakeMedication(dateString, scheduleTime)) {
        console.log('Cannot take medication yet - outside taking window')
        return
      }

      try {
        await medicationStore.markAsTaken(medication.id, scheduleTime)
        // Force update after marking as taken
        currentDate.value = new Date(currentDate.value)
      } catch (error) {
        console.error('Error marking medication as taken:', error)
      }
    }

    // Navigation
    const previousWeek = () => {
      currentDate.value = subWeeks(currentDate.value, 1)
    }

    const nextWeek = () => {
      currentDate.value = addWeeks(currentDate.value, 1)
    }

    const goToToday = () => {
      currentDate.value = new Date()
    }

    const navigateToMedications = () => {
      router.push('/medications?action=add')
    }

    // Auto-refresh for real-time updates
    let refreshInterval = null

    onMounted(() => {
      console.log('Schedule component mounted')
      console.log('Initial active medications:', medicationStore.activeMedications)

      refreshInterval = setInterval(() => {
        currentDate.value = new Date(currentDate.value)
      }, 30000) // Update every 30 seconds
    })

    onUnmounted(() => {
      if (refreshInterval) {
        clearInterval(refreshInterval)
      }
    })

    return {
      currentDate,
      weekDays,
      timeSlots,
      currentWeekRange,
      hasNoMedications,
      getMedicationsAtTime,
      getDayMedicationCount,
      getMedicationStatus,
      getStatusClass,
      formatTimeLabel,
      markAsTaken,
      isCurrentHour,
      isMedicationTaken,
      canTakeMedication,
      isUpcomingMedication,
      getTimeUntilAvailable,
      previousWeek,
      nextWeek,
      goToToday,
      navigateToMedications,
      isToday
    }
  }
}
</script>

<style scoped>
.schedule-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f8f9fa;
  min-height: 100vh;
}

/* Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.header-content {
  flex: 1;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 4px 0;
  letter-spacing: -0.5px;
}

.page-subtitle {
  font-size: 1rem;
  color: #666;
  margin: 0;
  font-weight: 400;
}

.calendar-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.current-week {
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a1a;
  min-width: 180px;
  text-align: center;
}

.nav-btn {
  width: 36px;
  height: 36px;
  border: 1px solid #e1e1e1;
  background: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.nav-btn:hover {
  border-color: #007aff;
  background: #f8f9ff;
}

.nav-icon {
  font-size: 1.2rem;
  color: #333;
  font-weight: 600;
}

.today-btn {
  padding: 8px 16px;
  border: 1px solid #007aff;
  background: #007aff;
  color: white;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.today-btn:hover {
  background: #0056cc;
  border-color: #0056cc;
}

/* Calendar Grid */
.calendar-grid {
  background: white;
  border-radius: 12px;
  border: 1px solid #e1e1e1;
  overflow: hidden;
  margin-bottom: 24px;
}

/* Week Header */
.week-header {
  display: grid;
  grid-template-columns: 80px repeat(7, 1fr);
  background: #f8f9fa;
  border-bottom: 1px solid #e1e1e1;
}

.time-label-header {
  padding: 16px 12px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #666;
  text-align: center;
  border-right: 1px solid #e1e1e1;
}

.day-header {
  padding: 12px 8px;
  text-align: center;
  border-right: 1px solid #e1e1e1;
  background: white;
}

.day-header:last-child {
  border-right: none;
}

.day-header.today {
  background: #007aff;
  color: white;
}

.day-name {
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
  opacity: 0.8;
}

.day-date {
  font-size: 1.2rem;
  font-weight: 700;
  margin-bottom: 4px;
}

.med-count {
  font-size: 0.7rem;
  opacity: 0.7;
  font-weight: 500;
}

/* Time Rows */
.time-row {
  display: grid;
  grid-template-columns: 80px repeat(7, 1fr);
  border-bottom: 1px solid #f0f0f0;
}

.time-row:last-child {
  border-bottom: none;
}

.time-row.current-hour {
  background: #fffbf0;
}

.time-label {
  padding: 12px;
  font-size: 0.8rem;
  color: #666;
  text-align: center;
  border-right: 1px solid #e1e1e1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 500;
}

.time-cell {
  min-height: 80px;
  padding: 4px;
  border-right: 1px solid #f0f0f0;
  position: relative;
}

.time-cell:last-child {
  border-right: none;
}

.time-cell.today {
  background: #f8f9ff;
}

.time-cell.weekend {
  background: #fafafa;
}

/* Medication Cards */
.medication-card {
  background: white;
  border: 1px solid #e1e1e1;
  border-radius: 8px;
  padding: 8px;
  margin-bottom: 4px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 60px;
}

.medication-card:hover {
  border-color: #007aff;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.medication-card.taken {
  background: #f0fff4;
  border-color: #34c759;
}

.medication-card.upcoming {
  background: #f0f7ff;
  border-color: #007aff;
}

.medication-card.missed {
  background: #fff5f5;
  border-color: #ff3b30;
}

.medication-card.due {
  background: #fffbf0;
  border-color: #ff9500;
}

.med-content {
  flex: 1;
  min-width: 0;
}

.med-name {
  font-size: 0.75rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.med-dosage {
  font-size: 0.7rem;
  color: #666;
  margin-bottom: 4px;
}

.med-time-info {
  font-size: 0.65rem;
  font-weight: 500;
}

.take-available {
  color: #34c759;
}

.take-later {
  color: #ff9500;
}

.take-missed {
  color: #ff3b30;
}

.med-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-indicator.taken {
  background: #34c759;
}

.status-indicator.upcoming {
  background: #007aff;
}

.status-indicator.missed {
  background: #ff3b30;
}

.status-indicator.due {
  background: #ff9500;
}

.take-btn {
  padding: 4px 8px;
  border: 1px solid #e1e1e1;
  background: white;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 50px;
  text-align: center;
}

.take-btn:hover:not(.disabled):not(.taken) {
  background: #007aff;
  border-color: #007aff;
  color: white;
}

.take-btn.taken {
  background: #34c759;
  border-color: #34c759;
  color: white;
  cursor: not-allowed;
}

.take-btn.available {
  background: #34c759;
  border-color: #34c759;
  color: white;
}

.take-btn.disabled {
  background: #f0f0f0;
  border-color: #e1e1e1;
  color: #999;
  cursor: not-allowed;
}

.btn-icon {
  font-size: 0.8rem;
}

.btn-text {
  font-size: 0.7rem;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px 40px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e1e1e1;
  margin-bottom: 24px;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-title {
  font-size: 1.3rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.empty-description {
  font-size: 1rem;
  color: #666;
  margin: 0 0 24px 0;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  text-decoration: none;
}

.btn-primary {
  background: #007aff;
  color: white;
}

.btn-primary:hover {
  background: #0056cc;
}

/* Status Legend */
.status-legend {
  display: flex;
  justify-content: center;
  gap: 24px;
  padding: 16px;
  background: white;
  border-radius: 8px;
  border: 1px solid #e1e1e1;
  margin-bottom: 16px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  color: #666;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-dot.upcoming {
  background: #007aff;
}

.status-dot.due {
  background: #ff9500;
}

.status-dot.taken {
  background: #34c759;
}

.status-dot.missed {
  background: #ff3b30;
}

/* Restriction Info */
.restriction-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #f0f7ff;
  border: 1px solid #007aff;
  border-radius: 8px;
  font-size: 0.85rem;
  color: #1a1a1a;
}

.info-icon {
  font-size: 1.2rem;
}

.info-text {
  flex: 1;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .schedule-container {
    padding: 16px;
  }

  .calendar-grid {
    font-size: 0.9rem;
  }

  .week-header {
    grid-template-columns: 60px repeat(7, 1fr);
  }

  .time-row {
    grid-template-columns: 60px repeat(7, 1fr);
  }

  .time-label-header,
  .time-label {
    padding: 8px 4px;
  }

  .time-cell {
    min-height: 70px;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .calendar-controls {
    justify-content: center;
  }

  .page-title {
    font-size: 1.75rem;
    text-align: center;
  }

  .page-subtitle {
    text-align: center;
  }

  .calendar-grid {
    border-radius: 8px;
    overflow-x: auto;
  }

  .week-header,
  .time-row {
    min-width: 700px;
  }

  .status-legend {
    flex-wrap: wrap;
    gap: 16px;
  }

  .medication-card {
    padding: 6px;
    min-height: 55px;
  }

  .med-name {
    font-size: 0.7rem;
  }

  .med-dosage {
    font-size: 0.65rem;
  }

  .med-time-info {
    font-size: 0.6rem;
  }

  .take-btn {
    min-width: 45px;
    padding: 3px 6px;
    font-size: 0.65rem;
  }
}

@media (max-width: 480px) {
  .schedule-container {
    padding: 12px;
  }

  .calendar-controls {
    flex-direction: column;
    gap: 8px;
  }

  .current-week {
    min-width: auto;
    order: -1;
  }

  .status-legend {
    gap: 12px;
    padding: 12px;
  }

  .legend-item {
    font-size: 0.75rem;
  }

  .restriction-info {
    padding: 10px 12px;
    font-size: 0.8rem;
  }
}

/* Scrollbar Styling */
.calendar-grid::-webkit-scrollbar {
  height: 6px;
}

.calendar-grid::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.calendar-grid::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.calendar-grid::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
