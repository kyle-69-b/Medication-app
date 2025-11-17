<template>
  <div class="dashboard-container">
    <!-- Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Medication Overview</h1>
        <p class="page-subtitle">Your daily medication management</p>
      </div>
    </div>

    <!-- Stats Overview -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon stat-blue">
          <div class="pill-bottle-icon"></div>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ medicationsDueToday.length }}</div>
          <div class="stat-label">Due Today</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-green">
          <div class="analytics-icon"></div>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ adherenceRate }}%</div>
          <div class="stat-label">Adherence</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-orange">
          <div class="refill-icon"></div>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ medicationsNeedingRefill.length }}</div>
          <div class="stat-label">Need Refill</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-purple">
          <div class="calendar-icon"></div>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ activeMedications.length }}</div>
          <div class="stat-label">Active</div>
        </div>
      </div>
    </div>

    <div class="content-grid">
      <!-- Today's Schedule -->
      <div class="content-card">
        <div class="card-header">
          <h2 class="card-title">Today's Schedule</h2>
          <router-link to="/schedule" class="text-link">View All</router-link>
        </div>

        <div class="card-content">
          <div v-if="todaysSchedule.length > 0" class="schedule-list">
            <div
              v-for="slot in todaysSchedule"
              :key="slot.time"
              class="schedule-slot"
              :class="getTimeSlotClass(slot.time)"
            >
              <div class="slot-time-container">
                <div class="slot-time">{{ formatTime(slot.time) }}</div>
                <div class="time-period">{{ getTimePeriod(slot.time) }}</div>
              </div>
              <div class="slot-medications">
                <div v-for="med in slot.medications" :key="med.id" class="medication-item">
                  <div class="med-info">
                    <span class="med-name">{{ med.name }}</span>
                    <span class="med-dosage">{{ med.dosage }}</span>
                  </div>
                  <div class="med-actions">
                    <button
                      @click="markAsTaken(med, slot.time)"
                      class="btn btn-success btn-sm"
                      :class="{ 'taken': isTaken(med, slot.time) }"
                      :disabled="isTaken(med, slot.time)"
                    >
                      <span v-if="isTaken(med, slot.time)" class="btn-icon">✓</span>
                      <span v-else class="btn-text">Take</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="empty-state">
            <div class="empty-icon">
              <div class="pill-bottle-icon"></div>
            </div>
            <h3 class="empty-title">No medications scheduled</h3>
            <p class="empty-description">Add medications to see your schedule</p>
            <button @click="showAddMedication" class="btn btn-primary">
              Add Medications
            </button>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="content-card">
        <div class="card-header">
          <h2 class="card-title">Quick Actions</h2>
        </div>

        <div class="card-content">
          <div class="actions-grid">
            <button @click="showAddMedication" class="action-btn">
              <div class="action-icon">
                <div class="add-icon"></div>
              </div>
              <div class="action-text">
                <div class="action-title">Add Medication</div>
                <div class="action-desc">Add new medication</div>
              </div>
            </button>

            <button @click="checkInteractions" class="action-btn" :disabled="activeMedications.length < 2 || isCheckingInteractions">
              <div class="action-icon">
                <div class="interaction-icon"></div>
              </div>
              <div class="action-text">
                <div class="action-title">
                  <span v-if="isCheckingInteractions">Checking...</span>
                  <span v-else>Check Interactions</span>
                </div>
                <div class="action-desc" v-if="activeMedications.length >= 2">
                  Check {{ activeMedications.length }} medications
                </div>
                <div class="action-desc" v-else>
                  Need 2+ medications
                </div>
              </div>
              <div v-if="isCheckingInteractions" class="action-loading"></div>
            </button>

            <button @click="quickRefill" class="action-btn" :disabled="medicationsNeedingRefill.length === 0 || isRefilling">
              <div class="action-icon">
                <div class="refill-action-icon"></div>
              </div>
              <div class="action-text">
                <div class="action-title">
                  <span v-if="isRefilling">Refilling...</span>
                  <span v-else>Quick Refill</span>
                </div>
                <div class="action-desc">{{ medicationsNeedingRefill.length }} need refill</div>
              </div>
              <div v-if="isRefilling" class="action-loading"></div>
            </button>

            <button @click="exportData" class="action-btn">
              <div class="action-icon">
                <div class="export-action-icon"></div>
              </div>
              <div class="action-text">
                <div class="action-title">Export Data</div>
                <div class="action-desc">Download your data</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Interactions Modal -->
    <div v-if="showInteractionsModal" class="modal-overlay" @click.self="closeInteractionsModal">
      <div class="modal interactions-modal">
        <div class="modal-header">
          <h2 class="modal-title">Medication Interactions Check</h2>
          <button @click="closeInteractionsModal" class="modal-close">×</button>
        </div>

        <div class="modal-body">
          <div class="interactions-summary">
            <div class="summary-item" v-if="interactionResults.highRisk.length > 0">
              <div class="summary-icon high-risk">⚠️</div>
              <div class="summary-text">
                <strong>{{ interactionResults.highRisk.length }} High Risk</strong> interactions found
              </div>
            </div>
            <div class="summary-item" v-if="interactionResults.mediumRisk.length > 0">
              <div class="summary-icon medium-risk">ℹ️</div>
              <div class="summary-text">
                <strong>{{ interactionResults.mediumRisk.length }} Medium Risk</strong> interactions found
              </div>
            </div>
            <div class="summary-item" v-if="interactionResults.lowRisk.length > 0">
              <div class="summary-icon low-risk">💡</div>
              <div class="summary-text">
                <strong>{{ interactionResults.lowRisk.length }} Low Risk</strong> interactions found
              </div>
            </div>
            <div class="summary-item success" v-if="totalInteractions === 0">
              <div class="summary-icon success">✅</div>
              <div class="summary-text">
                <strong>No significant interactions</strong> found between your medications
              </div>
            </div>
          </div>

          <!-- High Risk Interactions -->
          <div v-if="interactionResults.highRisk.length > 0" class="interactions-section">
            <h3 class="section-title high-risk">High Risk Interactions</h3>
            <div v-for="interaction in interactionResults.highRisk" :key="interaction.id" class="interaction-item high-risk">
              <div class="interaction-header">
                <span class="risk-badge high-risk">High Risk</span>
                <span class="interaction-meds">{{ interaction.medications.join(' + ') }}</span>
              </div>
              <p class="interaction-message">{{ interaction.message }}</p>
              <div class="interaction-advice">
                <strong>Recommendation:</strong> {{ interaction.advice }}
              </div>
            </div>
          </div>

          <!-- Medium Risk Interactions -->
          <div v-if="interactionResults.mediumRisk.length > 0" class="interactions-section">
            <h3 class="section-title medium-risk">Medium Risk Interactions</h3>
            <div v-for="interaction in interactionResults.mediumRisk" :key="interaction.id" class="interaction-item medium-risk">
              <div class="interaction-header">
                <span class="risk-badge medium-risk">Medium Risk</span>
                <span class="interaction-meds">{{ interaction.medications.join(' + ') }}</span>
              </div>
              <p class="interaction-message">{{ interaction.message }}</p>
              <div class="interaction-advice">
                <strong>Recommendation:</strong> {{ interaction.advice }}
              </div>
            </div>
          </div>

          <!-- Low Risk Interactions -->
          <div v-if="interactionResults.lowRisk.length > 0" class="interactions-section">
            <h3 class="section-title low-risk">Low Risk Interactions</h3>
            <div v-for="interaction in interactionResults.lowRisk" :key="interaction.id" class="interaction-item low-risk">
              <div class="interaction-header">
                <span class="risk-badge low-risk">Low Risk</span>
                <span class="interaction-meds">{{ interaction.medications.join(' + ') }}</span>
              </div>
              <p class="interaction-message">{{ interaction.message }}</p>
            </div>
          </div>

          <!-- Safety Notice -->
          <div class="safety-notice">
            <p>💡 <strong>Important:</strong> This is a simulated interaction check. Always consult with your healthcare provider or pharmacist about potential drug interactions.</p>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="closeInteractionsModal" class="btn btn-secondary">
            Close
          </button>
          <button @click="printInteractionsReport" class="btn btn-primary">
            Print Report
          </button>
        </div>
      </div>
    </div>

    <!-- Quick Refill Modal -->
    <div v-if="showRefillModal" class="modal-overlay" @click.self="closeRefillModal">
      <div class="modal refill-modal">
        <div class="modal-header">
          <h2 class="modal-title">Quick Refill Medications</h2>
          <button @click="closeRefillModal" class="modal-close">×</button>
        </div>

        <div class="modal-body">
          <div class="refill-summary">
            <p><strong>{{ medicationsNeedingRefill.length }} medications</strong> need refill</p>
          </div>

          <div class="refill-options">
            <div class="refill-option">
              <input
                type="radio"
                id="standardRefill"
                v-model="refillOption"
                value="standard"
                class="refill-radio"
              >
              <label for="standardRefill" class="refill-label">
                <div class="refill-option-content">
                  <div class="refill-option-title">Standard Refill</div>
                  <div class="refill-option-desc">Add 30 pills to each medication</div>
                </div>
              </label>
            </div>

            <div class="refill-option">
              <input
                type="radio"
                id="customRefill"
                v-model="refillOption"
                value="custom"
                class="refill-radio"
              >
              <label for="customRefill" class="refill-label">
                <div class="refill-option-content">
                  <div class="refill-option-title">Custom Amount</div>
                  <div class="refill-option-desc">Set specific quantities for each</div>
                </div>
              </label>
            </div>
          </div>

          <!-- Standard Refill Preview -->
          <div v-if="refillOption === 'standard'" class="refill-preview">
            <h3 class="preview-title">Refill Preview</h3>
            <div class="preview-list">
              <div v-for="med in medicationsNeedingRefill" :key="med.id" class="preview-item">
                <div class="preview-med-info">
                  <span class="preview-med-name">{{ med.name }}</span>
                  <span class="preview-med-dosage">{{ med.dosage }}</span>
                </div>
                <div class="preview-quantity">
                  <span class="current-quantity">{{ med.pillsRemaining }} → </span>
                  <span class="new-quantity">{{ med.pillsRemaining + 30 }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Custom Refill Inputs -->
          <div v-if="refillOption === 'custom'" class="custom-refill">
            <h3 class="preview-title">Set Custom Quantities</h3>
            <div class="custom-refill-list">
              <div v-for="med in medicationsNeedingRefill" :key="med.id" class="custom-refill-item">
                <div class="custom-med-info">
                  <span class="custom-med-name">{{ med.name }}</span>
                  <span class="custom-med-dosage">{{ med.dosage }}</span>
                  <span class="custom-current">Current: {{ med.pillsRemaining }}</span>
                </div>
                <div class="custom-quantity-input">
                  <input
                    type="number"
                    v-model.number="customQuantities[med.id]"
                    :placeholder="med.pillsRemaining + 30"
                    min="1"
                    max="999"
                    class="quantity-input"
                  >
                  <span class="quantity-label">pills</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="closeRefillModal" class="btn btn-secondary">
            Cancel
          </button>
          <button
            @click="confirmRefill"
            class="btn btn-primary"
            :disabled="isRefilling"
          >
            <span v-if="isRefilling" class="btn-loading-spinner"></span>
            {{ isRefilling ? 'Refilling...' : 'Confirm Refill' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, watch, ref, reactive } from 'vue'
import { useMedicationStore } from '@/stores/medicationStore'
import { formatTime, isToday, getTimeSlotCategory } from '@/utils/helpers'

export default {
  name: 'Dashboard',
  setup() {
    const medicationStore = useMedicationStore()

    // Interactions state
    const showInteractionsModal = ref(false)
    const isCheckingInteractions = ref(false)
    const interactionResults = reactive({
      highRisk: [],
      mediumRisk: [],
      lowRisk: []
    })

    // Refill state
    const showRefillModal = ref(false)
    const isRefilling = ref(false)
    const refillOption = ref('standard')
    const customQuantities = reactive({})

    const todaysSchedule = computed(() => {
      const schedule = {}
      const today = new Date()
      const now = new Date()

      medicationStore.activeMedications.forEach(med => {
        if (med.schedule && Array.isArray(med.schedule)) {
          med.schedule.forEach(time => {
            if (time && time.trim()) {
              try {
                const [hours, minutes] = time.split(':')
                const scheduledTime = new Date(today)
                scheduledTime.setHours(parseInt(hours), parseInt(minutes || 0), 0, 0)

                const timeDiff = scheduledTime.getTime() - now.getTime()
                const oneHourMs = 60 * 60 * 1000

                if (timeDiff > -oneHourMs) {
                  if (!schedule[time]) schedule[time] = []
                  schedule[time].push({
                    ...med,
                    scheduleTime: time
                  })
                }
              } catch (error) {
                console.warn('Invalid time format:', time, error)
              }
            }
          })
        }
      })

      return Object.keys(schedule)
        .sort((a, b) => {
          const timeA = a.replace(':', '')
          const timeB = b.replace(':', '')
          return parseInt(timeA) - parseInt(timeB)
        })
        .map(time => ({
          time,
          medications: schedule[time]
        }))
    })

    const isTaken = (medication, scheduleTime) => {
      if (!medication.history || !Array.isArray(medication.history)) return false

      const today = new Date().toDateString()
      return medication.history.some(history => {
        if (!history || !history.timestamp) return false

        try {
          const historyDate = new Date(history.timestamp).toDateString()
          const isSameTime = !scheduleTime || history.scheduleTime === scheduleTime
          return historyDate === today && isSameTime && history.taken === true
        } catch {
          return false
        }
      })
    }

    const markAsTaken = async (medication, scheduleTime) => {
      try {
        await medicationStore.markAsTaken(medication.id, scheduleTime)
      } catch (error) {
        console.error('Error marking medication as taken:', error)
      }
    }

    const showAddMedication = () => {
      window.location.href = '/medications?action=add'
    }

    // Enhanced Quick Refill Functionality
    const quickRefill = () => {
      if (medicationsNeedingRefill.value.length === 0) return

      // Initialize custom quantities
      medicationsNeedingRefill.value.forEach(med => {
        customQuantities[med.id] = med.pillsRemaining + 30
      })

      showRefillModal.value = true
    }

    const confirmRefill = async () => {
      isRefilling.value = true

      try {
        if (refillOption.value === 'standard') {
          // Standard refill - add 30 to each
          for (const med of medicationsNeedingRefill.value) {
            await medicationStore.refillMedication(med.id, 30)
          }
          medicationStore.addNotification(`Refilled ${medicationsNeedingRefill.value.length} medications`, 'success')
        } else {
          // Custom refill - use specified quantities
          let refilledCount = 0
          for (const med of medicationsNeedingRefill.value) {
            const quantity = customQuantities[med.id] - med.pillsRemaining
            if (quantity > 0) {
              await medicationStore.refillMedication(med.id, quantity)
              refilledCount++
            }
          }
          medicationStore.addNotification(`Refilled ${refilledCount} medications with custom quantities`, 'success')
        }

        closeRefillModal()
      } catch (error) {
        medicationStore.addNotification('Failed to refill medications', 'error')
        console.error('Refill error:', error)
      } finally {
        isRefilling.value = false
      }
    }

    const closeRefillModal = () => {
      showRefillModal.value = false
      refillOption.value = 'standard'
      // Clear custom quantities
      Object.keys(customQuantities).forEach(key => {
        delete customQuantities[key]
      })
    }

    // Enhanced Interactions Check with Loading State
    const checkInteractions = async () => {
      if (medicationStore.activeMedications.length < 2) {
        medicationStore.addNotification('Add at least 2 medications to check interactions', 'warning')
        return
      }

      isCheckingInteractions.value = true

      // Simulate API delay for realistic experience
      await new Promise(resolve => setTimeout(resolve, 1500))

      try {
        // Clear previous results
        interactionResults.highRisk = []
        interactionResults.mediumRisk = []
        interactionResults.lowRisk = []

        // Find interactions
        const interactions = findDrugInteractions(medicationStore.activeMedications)

        // Categorize by risk level
        interactions.forEach(interaction => {
          if (interaction.severity === 'high') {
            interactionResults.highRisk.push(interaction)
          } else if (interaction.severity === 'medium') {
            interactionResults.mediumRisk.push(interaction)
          } else {
            interactionResults.lowRisk.push(interaction)
          }
        })

        // Show modal with results
        showInteractionsModal.value = true

        // Also show notification
        const totalInteractions = interactions.length
        if (totalInteractions > 0) {
          const highRiskCount = interactionResults.highRisk.length
          if (highRiskCount > 0) {
            medicationStore.addNotification(`⚠️ Found ${highRiskCount} high-risk interactions`, 'error')
          } else {
            medicationStore.addNotification(`Found ${totalInteractions} potential interactions`, 'warning')
          }
        } else {
          medicationStore.addNotification('✅ No significant interactions found', 'success')
        }
      } catch (error) {
        medicationStore.addNotification('Failed to check interactions', 'error')
      } finally {
        isCheckingInteractions.value = false
      }
    }

    const findDrugInteractions = (medications) => {
      const interactions = []
      const medicationNames = medications.map(m => m.name.toLowerCase())

      // Comprehensive interaction database
      const interactionRules = [
        // High Risk Interactions
        {
          id: 'hr1',
          drugs: ['warfarin', 'aspirin', 'ibuprofen', 'naproxen'],
          message: 'Combining blood thinners with NSAIDs significantly increases bleeding risk',
          severity: 'high',
          advice: 'Consult your doctor immediately. Avoid taking these medications together.'
        },
        {
          id: 'hr2',
          drugs: ['lisinopril', 'ibuprofen', 'naproxen'],
          message: 'NSAIDs can reduce the effectiveness of blood pressure medications',
          severity: 'high',
          advice: 'Monitor blood pressure closely. Consider alternative pain relief.'
        },
        {
          id: 'hr3',
          drugs: ['metformin', 'alcohol'],
          message: 'Alcohol consumption with metformin increases risk of lactic acidosis',
          severity: 'high',
          advice: 'Avoid alcohol consumption while taking metformin.'
        },

        // Medium Risk Interactions
        {
          id: 'mr1',
          drugs: ['omeprazole', 'clopidogrel'],
          message: 'PPIs may reduce effectiveness of blood thinners',
          severity: 'medium',
          advice: 'Discuss alternative stomach acid medications with your doctor.'
        },
        {
          id: 'mr2',
          drugs: ['levothyroxine', 'calcium'],
          message: 'Calcium supplements can interfere with thyroid medication absorption',
          severity: 'medium',
          advice: 'Take thyroid medication 4 hours apart from calcium supplements.'
        },

        // Low Risk Interactions
        {
          id: 'lr1',
          drugs: ['vitamin d', 'calcium'],
          message: 'Enhanced calcium absorption when taken together',
          severity: 'low'
        }
      ]

      // Check for interactions
      interactionRules.forEach(rule => {
        const foundMeds = rule.drugs.filter(drug =>
          medicationNames.some(name => name.includes(drug))
        )

        if (foundMeds.length >= 2) {
          interactions.push({
            id: rule.id,
            medications: foundMeds,
            message: rule.message,
            severity: rule.severity,
            advice: rule.advice
          })
        }
      })

      // Check for therapeutic duplication
      const drugClasses = {
        painRelievers: ['ibuprofen', 'naproxen', 'aspirin', 'acetaminophen'],
        bloodPressure: ['lisinopril', 'amlodipine', 'metoprolol', 'losartan']
      }

      Object.values(drugClasses).forEach(drugClass => {
        const foundInClass = medicationNames.filter(name =>
          drugClass.some(drug => name.includes(drug))
        )
        if (foundInClass.length > 1) {
          interactions.push({
            id: `dupe_${drugClass[0]}`,
            medications: foundInClass,
            message: `Therapeutic duplication: Multiple ${drugClass[0]}-type medications detected`,
            severity: 'medium',
            advice: 'Consult your doctor about whether multiple medications in this class are necessary.'
          })
        }
      })

      return interactions
    }

    const closeInteractionsModal = () => {
      showInteractionsModal.value = false
    }

    const printInteractionsReport = () => {
      window.print()
    }

    const exportData = () => {
      const data = {
        medications: medicationStore.medications,
        exportDate: new Date().toISOString(),
        interactions: interactionResults
      }

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `medication-data-${new Date().toISOString().split('T')[0]}.json`
      a.click()
      URL.revokeObjectURL(url)

      medicationStore.addNotification('Data exported successfully', 'success')
    }

    const getTimeSlotClass = (time) => {
      return getTimeSlotCategory(time)
    }

    const getTimePeriod = (timeString) => {
      try {
        const hour = parseInt(timeString.split(':')[0])
        return hour >= 12 ? 'PM' : 'AM'
      } catch {
        return ''
      }
    }

    const totalInteractions = computed(() => {
      return interactionResults.highRisk.length + interactionResults.mediumRisk.length + interactionResults.lowRisk.length
    })

    watch(() => medicationStore.medications, () => {
      console.log('Medications updated in dashboard')
    }, { deep: true })

    return {
      medicationsDueToday: medicationStore.medicationsDueToday,
      adherenceRate: medicationStore.adherenceRate,
      medicationsNeedingRefill: medicationStore.medicationsNeedingRefill,
      activeMedications: medicationStore.activeMedications,
      todaysSchedule,
      showInteractionsModal,
      interactionResults,
      totalInteractions,
      isCheckingInteractions,
      showRefillModal,
      isRefilling,
      refillOption,
      customQuantities,
      formatTime,
      isTaken,
      markAsTaken,
      showAddMedication,
      quickRefill,
      confirmRefill,
      closeRefillModal,
      checkInteractions,
      exportData,
      getTimeSlotClass,
      getTimePeriod,
      closeInteractionsModal,
      printInteractionsReport
    }
  }
}
</script>

<style scoped>
.dashboard-container {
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

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 32px;
}

.stat-card {
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e5e7;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-blue {
  background: #007aff;
}

.stat-green {
  background: #34c759;
}

.stat-orange {
  background: #ff9500;
}

.stat-purple {
  background: #5856d6;
}

.pill-bottle-icon, .analytics-icon, .refill-icon, .calendar-icon,
.add-icon, .interaction-icon, .refill-action-icon, .export-action-icon {
  width: 24px;
  height: 24px;
  background: white;
  border-radius: 2px;
  position: relative;
}

.pill-bottle-icon::before {
  content: '';
  position: absolute;
  top: -3px;
  left: 50%;
  transform: translateX(-50%);
  width: 16px;
  height: 4px;
  background: white;
  border-radius: 2px 2px 0 0;
}

.pill-bottle-icon::after {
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

.analytics-icon {
  background: transparent;
  border: 2px solid white;
  border-radius: 4px;
}

.analytics-icon::before {
  content: '';
  position: absolute;
  bottom: 4px;
  left: 4px;
  right: 4px;
  height: 4px;
  background: white;
  border-radius: 1px;
}

.analytics-icon::after {
  content: '';
  position: absolute;
  bottom: 4px;
  left: 6px;
  right: 6px;
  height: 8px;
  background: white;
  border-radius: 1px;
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

.calendar-icon {
  background: transparent;
  border: 2px solid white;
  border-radius: 4px;
}

.calendar-icon::before {
  content: '';
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  height: 2px;
  background: white;
}

.calendar-icon::after {
  content: '';
  position: absolute;
  top: 8px;
  left: 6px;
  width: 2px;
  height: 8px;
  background: white;
}

.calendar-icon::after {
  content: '';
  position: absolute;
  top: 8px;
  left: 6px;
  width: 2px;
  height: 8px;
  background: white;
}

.calendar-icon::before {
  content: '';
  position: absolute;
  top: 8px;
  right: 6px;
  width: 2px;
  height: 8px;
  background: white;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #1d1d1f;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 0.9rem;
  color: #86868b;
  font-weight: 500;
}

/* Content Grid */
.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.content-card {
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e5e7;
  overflow: hidden;
  transition: all 0.3s ease;
}

.content-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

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

.text-link {
  font-size: 0.85rem;
  color: #007aff;
  text-decoration: none;
  font-weight: 500;
}

.card-content {
  padding: 24px;
}

/* Schedule */
.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.schedule-slot {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: #fbfbfd;
  border-radius: 12px;
  border: 1px solid #f0f0f0;
  transition: all 0.2s ease;
}

.schedule-slot:hover {
  border-color: #e5e5e7;
}

.schedule-slot.morning {
  border-left: 3px solid #ff9500;
}

.schedule-slot.afternoon {
  border-left: 3px solid #007aff;
}

.schedule-slot.evening {
  border-left: 3px solid #5856d6;
}

.schedule-slot.night {
  border-left: 3px solid #5ac8fa;
}

.slot-time-container {
  min-width: 70px;
  text-align: center;
}

.slot-time {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 2px;
}

.time-period {
  font-size: 0.8rem;
  color: #86868b;
  font-weight: 500;
}

.slot-medications {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.medication-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.medication-item:not(:last-child) {
  border-bottom: 1px solid #f0f0f0;
}

.med-info {
  display: flex;
  flex-direction: column;
}

.med-name {
  font-size: 0.95rem;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 2px;
}

.med-dosage {
  font-size: 0.8rem;
  color: #86868b;
  font-weight: 500;
}

.med-actions {
  flex-shrink: 0;
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 16px;
  border: none;
  border-radius: 10px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  text-decoration: none;
  gap: 6px;
}

.btn-primary {
  background: #007aff;
  color: white;
}

.btn-primary:hover {
  background: #0056cc;
  transform: translateY(-1px);
}

.btn-success {
  background: #34c759;
  color: white;
}

.btn-success:hover {
  background: #30a14e;
}

.btn-success:disabled, .btn-success.taken {
  background: #8e8e93;
  cursor: not-allowed;
  transform: none;
}

.btn-secondary {
  background: #f2f2f7;
  color: #1d1d1f;
  border: 1px solid #e5e5e7;
}

.btn-secondary:hover {
  background: #e5e5e7;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 0.8rem;
}

.btn-icon {
  font-size: 0.9rem;
  font-weight: 600;
}

.btn-text {
  font-weight: 600;
}

.btn-loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Actions Grid */
.actions-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

.action-btn {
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
  width: 100%;
  position: relative;
}

.action-btn:hover:not(:disabled) {
  background: #007aff;
  border-color: #007aff;
  transform: translateY(-1px);
}

.action-btn:hover:not(:disabled) .action-title,
.action-btn:hover:not(:disabled) .action-desc {
  color: white;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: #007aff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.action-btn:nth-child(2) .action-icon {
  background: #ff9500;
}

.action-btn:nth-child(3) .action-icon {
  background: #34c759;
}

.action-btn:nth-child(4) .action-icon {
  background: #5856d6;
}

.add-icon, .interaction-icon, .refill-action-icon, .export-action-icon {
  width: 20px;
  height: 20px;
  background: white;
  position: relative;
}

.add-icon::before, .add-icon::after {
  content: '';
  position: absolute;
  background: #007aff;
}

.add-icon::before {
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 2px;
  height: 12px;
}

.add-icon::after {
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 12px;
  height: 2px;
}

.interaction-icon {
  background: transparent;
  border: 2px solid white;
  border-radius: 2px;
}

.interaction-icon::before {
  content: '!';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 12px;
  font-weight: bold;
}

.refill-action-icon {
  background: transparent;
  border: 2px solid white;
  border-radius: 4px;
}

.refill-action-icon::before {
  content: '';
  position: absolute;
  top: 4px;
  left: 50%;
  transform: translateX(-50%);
  width: 2px;
  height: 6px;
  background: white;
}

.export-action-icon {
  background: transparent;
  border: 2px solid white;
  border-radius: 2px;
}

.export-action-icon::before {
  content: '';
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  height: 2px;
  background: white;
}

.export-action-icon::after {
  content: '';
  position: absolute;
  bottom: 4px;
  left: 4px;
  right: 4px;
  height: 6px;
  background: white;
  border-radius: 1px;
}

.action-text {
  flex: 1;
}

.action-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 2px;
}

.action-desc {
  font-size: 0.8rem;
  color: #86868b;
  font-weight: 400;
}

.action-loading {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

/* Empty States */
.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #86868b;
}

.empty-icon {
  width: 80px;
  height: 80px;
  background: #f2f2f7;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
}

.empty-title {
  font-size: 1.3rem;
  font-weight: 600;
  color: #1d1d1f;
  margin: 0 0 8px 0;
}

.empty-description {
  font-size: 1rem;
  margin: 0 0 24px 0;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal {
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-title {
  font-size: 1.4rem;
  font-weight: 600;
  color: #1d1d1f;
  margin: 0;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #86868b;
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
}

.modal-close:hover {
  background: #f2f2f7;
}

.modal-body {
  padding: 24px;
}

.modal-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding: 24px;
  border-top: 1px solid #f0f0f0;
}

/* Interactions Modal Styles */
.interactions-summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
  padding: 16px;
  background: #fbfbfd;
  border-radius: 12px;
  border: 1px solid #f0f0f0;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}

.summary-item.success {
  color: #34c759;
}

.summary-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
}

.summary-icon.high-risk {
  color: #ff3b30;
}

.summary-icon.medium-risk {
  color: #ff9500;
}

.summary-icon.low-risk {
  color: #007aff;
}

.summary-icon.success {
  color: #34c759;
}

.summary-text {
  font-size: 0.95rem;
  font-weight: 500;
}

.interactions-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 2px solid;
}

.section-title.high-risk {
  color: #ff3b30;
  border-bottom-color: #ff3b30;
}

.section-title.medium-risk {
  color: #ff9500;
  border-bottom-color: #ff9500;
}

.section-title.low-risk {
  color: #007aff;
  border-bottom-color: #007aff;
}

.interaction-item {
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 12px;
  border-left: 4px solid;
}

.interaction-item.high-risk {
  background: #fff5f5;
  border-left-color: #ff3b30;
}

.interaction-item.medium-risk {
  background: #fffbf0;
  border-left-color: #ff9500;
}

.interaction-item.low-risk {
  background: #f0f7ff;
  border-left-color: #007aff;
}

.interaction-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.risk-badge {
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.risk-badge.high-risk {
  background: #ff3b30;
  color: white;
}

.risk-badge.medium-risk {
  background: #ff9500;
  color: white;
}

.risk-badge.low-risk {
  background: #007aff;
  color: white;
}

.interaction-meds {
  font-weight: 600;
  color: #1d1d1f;
}

.interaction-message {
  margin: 0 0 8px 0;
  color: #1d1d1f;
  line-height: 1.4;
}

.interaction-advice {
  padding: 8px;
  background: white;
  border-radius: 6px;
  font-size: 0.9rem;
  color: #86868b;
  border: 1px solid #f0f0f0;
}

.safety-notice {
  padding: 16px;
  background: #f0f7ff;
  border-radius: 8px;
  border: 1px solid #007aff;
  margin-top: 24px;
}

.safety-notice p {
  margin: 0;
  font-size: 0.9rem;
  color: #1d1d1f;
  line-height: 1.4;
}

/* Refill Modal Styles */
.refill-summary {
  padding: 16px;
  background: #f0f7ff;
  border-radius: 8px;
  border: 1px solid #007aff;
  margin-bottom: 20px;
}

.refill-summary p {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #1d1d1f;
}

.refill-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.refill-option {
  display: flex;
  align-items: center;
}

.refill-radio {
  margin-right: 12px;
}

.refill-label {
  display: flex;
  align-items: center;
  padding: 16px;
  border: 2px solid #f0f0f0;
  border-radius: 12px;
  cursor: pointer;
  flex: 1;
  transition: all 0.2s ease;
}

.refill-label:hover {
  border-color: #007aff;
  background: #f0f7ff;
}

.refill-radio:checked + .refill-label {
  border-color: #007aff;
  background: #f0f7ff;
}

.refill-option-content {
  flex: 1;
}

.refill-option-title {
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 4px;
}

.refill-option-desc {
  font-size: 0.9rem;
  color: #86868b;
}

.refill-preview, .custom-refill {
  margin-top: 20px;
}

.preview-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 16px;
}

.preview-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.preview-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #fbfbfd;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
}

.preview-med-info {
  display: flex;
  flex-direction: column;
}

.preview-med-name {
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 2px;
}

.preview-med-dosage {
  font-size: 0.8rem;
  color: #86868b;
}

.preview-quantity {
  font-weight: 600;
}

.current-quantity {
  color: #86868b;
}

.new-quantity {
  color: #34c759;
}

.custom-refill-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.custom-refill-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #fbfbfd;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
}

.custom-med-info {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.custom-med-name {
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 4px;
}

.custom-med-dosage {
  font-size: 0.8rem;
  color: #86868b;
  margin-bottom: 2px;
}

.custom-current {
  font-size: 0.8rem;
  color: #86868b;
}

.custom-quantity-input {
  display: flex;
  align-items: center;
  gap: 8px;
}

.quantity-input {
  width: 80px;
  padding: 8px 12px;
  border: 1px solid #e5e5e7;
  border-radius: 6px;
  font-size: 0.9rem;
  text-align: center;
}

.quantity-input:focus {
  outline: none;
  border-color: #007aff;
}

.quantity-label {
  font-size: 0.8rem;
  color: #86868b;
  min-width: 40px;
}

/* Responsive */
@media (max-width: 768px) {
  .dashboard-container {
    padding: 16px;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .content-grid {
    grid-template-columns: 1fr;
  }

  .page-title {
    font-size: 2rem;
  }

  .schedule-slot {
    flex-direction: column;
    gap: 12px;
  }

  .slot-time-container {
    text-align: left;
  }

  .modal {
    margin: 0;
    border-radius: 16px 16px 0 0;
    max-height: 80vh;
  }

  .modal-overlay {
    align-items: flex-end;
    padding: 0;
  }

  .modal-footer {
    flex-direction: column;
  }

  .custom-refill-item {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .custom-quantity-input {
    justify-content: space-between;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .interactions-summary {
    padding: 12px;
  }

  .summary-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .refill-options {
    gap: 8px;
  }

  .refill-label {
    padding: 12px;
  }
}

/* Print Styles */
@media print {
  .navbar, .sidebar, .modal-overlay, .modal-footer button {
    display: none !important;
  }

  .interactions-modal, .refill-modal {
    box-shadow: none !important;
    border: 2px solid #000 !important;
    max-width: none !important;
    max-height: none !important;
  }

  .interaction-item, .preview-item, .custom-refill-item {
    break-inside: avoid;
  }
}
</style>
