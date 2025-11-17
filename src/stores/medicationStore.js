import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useLocalStorage } from '@/composables/useLocalStorage'

export const useMedicationStore = defineStore('medications', () => {
  const { getItem, setItem } = useLocalStorage()

  // State
  const medications = ref(getItem('medications') || [])
  const selectedMedication = ref(null)
  const isLoading = ref(false)
  const notifications = ref([])

  // Getters
  const activeMedications = computed(() =>
    medications.value.filter(med => med.isActive && !med.archived)
  )

  const medicationsDueToday = computed(() => {
    const today = new Date().toDateString()
    return activeMedications.value.filter(med =>
      med.schedule && med.schedule.some(time => {
        const scheduledTime = new Date(`${today} ${time}`)
        return scheduledTime > new Date()
      })
    )
  })

  const adherenceRate = computed(() => {
    const taken = medications.value.reduce((acc, med) =>
      acc + (med.history ? med.history.filter(h => h.taken && isToday(h.timestamp)).length : 0), 0)
    const total = medications.value.reduce((acc, med) =>
      acc + (med.schedule ? med.schedule.length : 0), 0)
    return total > 0 ? Math.round((taken / total) * 100) : 0
  })

  const medicationsNeedingRefill = computed(() => {
    return activeMedications.value.filter(med =>
      med.pillsRemaining <= med.refillThreshold
    )
  })

  const recentActivity = computed(() => {
    const activities = []
    medications.value.forEach(med => {
      if (med.history) {
        med.history.slice(-10).forEach(history => {
          activities.push({
            id: `${med.id}-${history.timestamp}`,
            timestamp: history.timestamp,
            medication: med.name,
            action: history.taken ? 'taken' : 'missed',
            dosage: med.dosage
          })
        })
      }
    })
    return activities
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 10)
  })

  // Actions with realistic delays
  const addMedication = async (medicationData) => {
    isLoading.value = true

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800))

    try {
      const newMedication = {
        id: generateId(),
        name: medicationData.name || '',
        dosage: medicationData.dosage || '',
        schedule: Array.isArray(medicationData.schedule) ? medicationData.schedule : ['08:00'],
        pillsRemaining: parseInt(medicationData.pillsRemaining) || 30,
        refillThreshold: parseInt(medicationData.refillThreshold) || 7,
        instructions: medicationData.instructions || '',
        history: [],
        lastTaken: null,
        lastRefill: null,
        createdAt: new Date().toISOString(),
        isActive: true,
        archived: false
      }

      // Use unshift for immediate visibility at the top
      medications.value.unshift(newMedication)
      await saveToStorage()

      // Add success notification
      addNotification(`${newMedication.name} added successfully`, 'success')

      return newMedication
    } catch (error) {
      addNotification('Failed to add medication', 'error')
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const updateMedication = async (id, updates) => {
    isLoading.value = true
    await new Promise(resolve => setTimeout(resolve, 500))

    try {
      const index = medications.value.findIndex(med => med.id === id)
      if (index !== -1) {
        medications.value[index] = { ...medications.value[index], ...updates }
        await saveToStorage()
        addNotification(`Updated ${medications.value[index].name}`, 'success')
      }
    } finally {
      isLoading.value = false
    }
  }

  const markAsTaken = async (medicationId, scheduleTime = null) => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const medication = medications.value.find(med => med.id === medicationId)
    if (medication) {
      medication.lastTaken = new Date().toISOString()
      medication.pillsRemaining = Math.max(0, medication.pillsRemaining - 1)

      if (!medication.history) {
        medication.history = []
      }

      medication.history.push({
        id: generateId(),
        timestamp: new Date().toISOString(),
        taken: true,
        scheduleTime,
        dosage: medication.dosage
      })

      await saveToStorage()
      addNotification(`Marked ${medication.name} as taken`, 'success')
    }
  }

  const deleteMedication = async (id) => {
    await new Promise(resolve => setTimeout(resolve, 400))

    const medication = medications.value.find(med => med.id === id)
    if (medication) {
      medications.value = medications.value.filter(med => med.id !== id)
      await saveToStorage()
      addNotification(`Removed ${medication.name}`, 'info')
    }
  }

  const refillMedication = async (id, quantity = 30) => {
    await new Promise(resolve => setTimeout(resolve, 500))

    const medication = medications.value.find(med => med.id === id)
    if (medication) {
      medication.pillsRemaining += parseInt(quantity)
      medication.lastRefill = new Date().toISOString()
      await saveToStorage()
      addNotification(`Refilled ${medication.name}`, 'success')
    }
  }

  const skipMedication = async (medicationId, scheduleTime) => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const medication = medications.value.find(med => med.id === medicationId)
    if (medication) {
      if (!medication.history) {
        medication.history = []
      }

      medication.history.push({
        id: generateId(),
        timestamp: new Date().toISOString(),
        taken: false,
        scheduleTime,
        dosage: medication.dosage,
        skipped: true
      })
      await saveToStorage()
      addNotification(`Skipped ${medication.name}`, 'warning')
    }
  }

  const addNotification = (message, type = 'info') => {
    const notification = {
      id: generateId(),
      message,
      type,
      timestamp: new Date()
    }
    notifications.value.unshift(notification)

    // Auto remove after 5 seconds
    setTimeout(() => {
      notifications.value = notifications.value.filter(n => n.id !== notification.id)
    }, 5000)
  }

  const clearNotification = (id) => {
    notifications.value = notifications.value.filter(n => n.id !== id)
  }

  // Helper functions
  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  const isToday = (date) => {
    try {
      const today = new Date()
      const compareDate = new Date(date)
      return compareDate.toDateString() === today.toDateString()
    } catch {
      return false
    }
  }

  const saveToStorage = async () => {
    setItem('medications', medications.value)
  }

  return {
    // State
    medications,
    selectedMedication,
    isLoading,
    notifications,

    // Getters
    activeMedications,
    medicationsDueToday,
    adherenceRate,
    medicationsNeedingRefill,
    recentActivity,

    // Actions
    addMedication,
    updateMedication,
    markAsTaken,
    deleteMedication,
    refillMedication,
    skipMedication,
    addNotification,
    clearNotification
  }
})
