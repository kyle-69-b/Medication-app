<template>
  <div class="page-container">
    <!-- Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Medications</h1>
        <p class="page-subtitle">Manage your medication list and schedules</p>
      </div>
      <button @click="openAddModal" class="btn btn-primary">
        <span class="btn-icon">+</span>
        Add Medication
      </button>
    </div>

    <!-- Add Medication Modal -->
    <div v-if="showAddForm" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <div class="modal-header">
          <h2 class="modal-title">Add New Medication</h2>
          <button @click="closeModal" class="modal-close">×</button>
        </div>

        <form @submit.prevent="submitMedication" class="modal-body">
          <!-- Medication Name -->
          <div class="form-group">
            <label class="form-label">Medication Name *</label>
            <input
              v-model="newMedication.name"
              type="text"
              class="form-input"
              :class="{ 'error': fieldErrors.name }"
              placeholder="e.g., Lisinopril"
              @input="validateField('name')"
              @blur="validateField('name')"
            >
            <div class="real-time-feedback">
              <div v-if="fieldErrors.name" class="error-message">
                {{ fieldErrors.name }}
              </div>
            </div>
          </div>

          <!-- Dosage -->
          <div class="form-group">
            <label class="form-label">Dosage *</label>
            <input
              v-model="newMedication.dosage"
              type="text"
              class="form-input"
              :class="{ 'error': fieldErrors.dosage }"
              placeholder="e.g., 10mg"
              @input="validateField('dosage')"
              @blur="validateField('dosage')"
            >
            <div class="real-time-feedback">
              <div v-if="fieldErrors.dosage" class="error-message">
                {{ fieldErrors.dosage }}
              </div>
            </div>
          </div>

          <!-- Schedule Times -->
          <div class="form-group">
            <label class="form-label">Schedule Times *</label>
            <div class="time-inputs">
              <div v-for="(time, index) in newMedication.schedule" :key="index" class="time-row">
                <input
                  v-model="newMedication.schedule[index]"
                  type="time"
                  class="form-input"
                  :class="{ 'error': timeErrors[index] }"
                  @change="validateTime(index)"
                >
                <button
                  v-if="newMedication.schedule.length > 1"
                  type="button"
                  @click="removeTimeSlot(index)"
                  class="btn-remove"
                >
                  Remove
                </button>
              </div>
              <button type="button" @click="addTimeSlot" class="btn btn-secondary">
                + Add Time
              </button>
              <div class="real-time-feedback">
                <div v-if="fieldErrors.schedule" class="error-message">
                  {{ fieldErrors.schedule }}
                </div>
              </div>
            </div>
          </div>

          <!-- Quantity & Refill -->
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Current Quantity</label>
              <input
                v-model.number="newMedication.pillsRemaining"
                type="number"
                class="form-input"
                min="0"
                placeholder="30"
                @input="validateQuantity"
              >
              <div class="real-time-feedback">
                <div v-if="fieldErrors.pillsRemaining" class="error-message">
                  {{ fieldErrors.pillsRemaining }}
                </div>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Refill Alert</label>
              <input
                v-model.number="newMedication.refillThreshold"
                type="number"
                class="form-input"
                min="1"
                placeholder="7"
                @input="validateRefillThreshold"
              >
              <div class="real-time-feedback">
                <div v-if="fieldErrors.refillThreshold" class="error-message">
                  {{ fieldErrors.refillThreshold }}
                </div>
              </div>
            </div>
          </div>

          <!-- Instructions -->
          <div class="form-group">
            <label class="form-label">Instructions (Optional)</label>
            <textarea
              v-model="newMedication.instructions"
              class="form-textarea"
              placeholder="Take with food, avoid alcohol, etc."
              rows="3"
            ></textarea>
          </div>
        </form>

        <div class="modal-footer">
          <button
            type="button"
            @click="closeModal"
            class="btn btn-secondary"
            :disabled="isSubmitting"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="btn btn-primary"
            :class="{
              'btn-loading': isSubmitting,
              'btn-success': submitSuccess
            }"
            :disabled="!isFormValid || isSubmitting"
            @click="submitMedication"
          >
            <span v-if="isSubmitting" class="btn-loading-spinner"></span>
            <span v-else-if="submitSuccess" class="btn-success-icon">✓</span>
            <span v-else>Add Medication</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Medications List -->
    <div class="content-card">
      <div class="card-header">
        <h2 class="card-title">Active Medications</h2>
        <div class="card-stats">
          <span class="stat">{{ activeMedications.length }} total</span>
          <span v-if="medicationsNeedingRefill.length > 0" class="stat stat-warning">
            {{ medicationsNeedingRefill.length }} need refill
          </span>
        </div>
      </div>

      <div class="card-content">
        <div v-if="activeMedications.length === 0" class="empty-state">
          <div class="empty-icon">
            <div class="pill-bottle-icon"></div>
          </div>
          <h3 class="empty-title">No medications added</h3>
          <p class="empty-description">Get started by adding your first medication</p>
          <button @click="openAddModal" class="btn btn-primary">
            Add First Medication
          </button>
        </div>

        <div v-else class="medications-list">
          <div
            v-for="med in activeMedications"
            :key="med.id"
            class="medication-card"
            :class="{ 'urgent': getRefillUrgency(med) === 'high' }"
          >
            <div class="med-header">
              <div class="med-title">
                <h3 class="med-name">{{ med.name }}</h3>
                <span class="med-dosage">{{ med.dosage }}</span>
              </div>
              <div class="med-status">
                <span v-if="getRefillUrgency(med) === 'high'" class="status-badge status-error">Low Stock</span>
                <span v-else-if="getRefillUrgency(med) === 'medium'" class="status-badge status-warning">Refill Soon</span>
              </div>
            </div>

            <div class="med-details">
              <div class="detail-item">
                <span class="detail-label">Schedule:</span>
                <span class="detail-value">{{ formatSchedule(med.schedule) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Remaining:</span>
                <span class="detail-value" :class="getUrgencyClass(getRefillUrgency(med))">
                  {{ med.pillsRemaining }} pills
                </span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Last Taken:</span>
                <span class="detail-value">
                  {{ med.lastTaken ? formatTime(med.lastTaken) : 'Not taken yet' }}
                </span>
              </div>
            </div>

            <div v-if="med.instructions" class="med-instructions">
              <span class="instructions-label">Instructions:</span>
              <span class="instructions-text">{{ med.instructions }}</span>
            </div>

            <div class="med-actions">
              <button
                @click="markAsTaken(med)"
                class="btn btn-success btn-sm"
                :disabled="medicationStore.isLoading"
              >
                <span v-if="medicationStore.isLoading" class="btn-loading-spinner sm"></span>
                <span v-else>Take Now</span>
              </button>
              <button
                @click="refillMedication(med)"
                class="btn btn-secondary btn-sm"
                :disabled="medicationStore.isLoading"
              >
                Refill
              </button>
              <button
                @click="deleteMedication(med.id)"
                class="btn btn-destructive btn-sm"
                :disabled="medicationStore.isLoading"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useMedicationStore } from '@/stores/medicationStore'
import { formatTime } from '@/utils/helpers'

export default {
  name: 'Medications',
  setup() {
    const medicationStore = useMedicationStore()
    const route = useRoute()

    const showAddForm = ref(false)
    const isSubmitting = ref(false)
    const submitSuccess = ref(false)

    // Real-time validation states
    const fieldErrors = reactive({})
    const timeErrors = reactive({})

    const newMedication = reactive({
      name: '',
      dosage: '',
      schedule: ['08:00'],
      pillsRemaining: 30,
      refillThreshold: 7,
      instructions: ''
    })

    // Computed properties for real-time validation
    const activeMedications = computed(() => {
      return medicationStore.activeMedications || []
    })

    const medicationsNeedingRefill = computed(() => {
      return medicationStore.medicationsNeedingRefill || []
    })

    const isFormValid = computed(() => {
      return newMedication.name.trim() &&
             newMedication.dosage.trim() &&
             newMedication.schedule.length > 0 &&
             newMedication.schedule.every(time => time && time.trim()) &&
             !fieldErrors.name &&
             !fieldErrors.dosage &&
             !fieldErrors.schedule &&
             !fieldErrors.pillsRemaining &&
             !fieldErrors.refillThreshold
    })

    // Watch for store updates to ensure reactivity
    watch(() => medicationStore.medications, () => {
      console.log('Medications updated in store')
    }, { deep: true })

    onMounted(() => {
      if (route.query.action === 'add') {
        openAddModal()
      }
    })

    // Real-time validation functions
    const validateField = (field) => {
      const value = newMedication[field]
      delete fieldErrors[field]

      switch (field) {
        case 'name':
          if (!value.trim()) {
            fieldErrors.name = 'Medication name is required'
          } else if (value.trim().length < 2) {
            fieldErrors.name = 'Name must be at least 2 characters'
          }
          break

        case 'dosage':
          if (!value.trim()) {
            fieldErrors.dosage = 'Dosage is required'
          } else if (value.trim().length < 2) {
            fieldErrors.dosage = 'Please enter a valid dosage'
          }
          break

        case 'schedule':
          if (newMedication.schedule.length === 0) {
            fieldErrors.schedule = 'At least one schedule time is required'
          } else if (newMedication.schedule.some(time => !time)) {
            fieldErrors.schedule = 'All schedule times must be set'
          } else {
            delete fieldErrors.schedule
          }
          break
      }
    }

    const validateTime = (index) => {
      const time = newMedication.schedule[index]
      if (!time) {
        timeErrors[index] = 'Time is required'
      } else {
        delete timeErrors[index]
      }
      validateField('schedule')
    }

    const validateQuantity = () => {
      const value = newMedication.pillsRemaining
      if (value < 0) {
        fieldErrors.pillsRemaining = 'Quantity cannot be negative'
      } else {
        delete fieldErrors.pillsRemaining
      }
    }

    const validateRefillThreshold = () => {
      const value = newMedication.refillThreshold
      if (value < 1) {
        fieldErrors.refillThreshold = 'Refill threshold must be at least 1'
      } else {
        delete fieldErrors.refillThreshold
      }
    }

    const openAddModal = () => {
      showAddForm.value = true
      // Reset form state when opening
      nextTick(() => {
        Object.keys(fieldErrors).forEach(key => delete fieldErrors[key])
        Object.keys(timeErrors).forEach(key => delete timeErrors[key])
        submitSuccess.value = false
      })
    }

    const submitMedication = async () => {
      if (!isFormValid.value) {
        // Validate all fields to show errors
        validateField('name')
        validateField('dosage')
        validateField('schedule')
        validateQuantity()
        validateRefillThreshold()
        return
      }

      isSubmitting.value = true

      try {
        await medicationStore.addMedication({
          name: newMedication.name.trim(),
          dosage: newMedication.dosage.trim(),
          schedule: [...newMedication.schedule],
          pillsRemaining: parseInt(newMedication.pillsRemaining) || 30,
          refillThreshold: parseInt(newMedication.refillThreshold) || 7,
          instructions: newMedication.instructions.trim()
        })

        // Show success state
        submitSuccess.value = true

        // Wait a moment to show success state
        await new Promise(resolve => setTimeout(resolve, 800))

        // Reset and close
        Object.assign(newMedication, {
          name: '',
          dosage: '',
          schedule: ['08:00'],
          pillsRemaining: 30,
          refillThreshold: 7,
          instructions: ''
        })

        // Clear validation states
        Object.keys(fieldErrors).forEach(key => delete fieldErrors[key])
        Object.keys(timeErrors).forEach(key => delete timeErrors[key])

        showAddForm.value = false
        submitSuccess.value = false

      } catch (error) {
        console.error('Error adding medication:', error)
      } finally {
        isSubmitting.value = false
      }
    }

    const closeModal = () => {
      if (!isSubmitting.value) {
        showAddForm.value = false
        // Reset form
        Object.assign(newMedication, {
          name: '',
          dosage: '',
          schedule: ['08:00'],
          pillsRemaining: 30,
          refillThreshold: 7,
          instructions: ''
        })
        // Clear errors
        Object.keys(fieldErrors).forEach(key => delete fieldErrors[key])
        Object.keys(timeErrors).forEach(key => delete timeErrors[key])
        submitSuccess.value = false
      }
    }

    const addTimeSlot = () => {
      newMedication.schedule.push('12:00')
      validateField('schedule')
    }

    const removeTimeSlot = (index) => {
      if (newMedication.schedule.length > 1) {
        newMedication.schedule.splice(index, 1)
        delete timeErrors[index]
        validateField('schedule')
      }
    }

    const markAsTaken = async (medication) => {
      await medicationStore.markAsTaken(medication.id)
    }

    const refillMedication = async (medication) => {
      const quantity = prompt(`How many pills are you adding to ${medication.name}?`, '30')
      if (quantity && !isNaN(quantity) && parseInt(quantity) > 0) {
        await medicationStore.refillMedication(medication.id, parseInt(quantity))
      }
    }

    const deleteMedication = async (id) => {
      if (confirm('Are you sure you want to delete this medication?')) {
        await medicationStore.deleteMedication(id)
      }
    }

    const formatSchedule = (schedule) => {
      return schedule.map(time => formatTime(time)).join(', ')
    }

    const getRefillUrgency = (medication) => {
      if (medication.pillsRemaining <= 3) return 'high'
      if (medication.pillsRemaining <= 7) return 'medium'
      return 'low'
    }

    const getUrgencyClass = (urgency) => {
      return `urgency-${urgency}`
    }

    return {
      medicationStore,
      activeMedications,
      medicationsNeedingRefill,
      showAddForm,
      newMedication,
      fieldErrors,
      timeErrors,
      isSubmitting,
      submitSuccess,
      isFormValid,
      openAddModal,
      submitMedication,
      closeModal,
      addTimeSlot,
      removeTimeSlot,
      markAsTaken,
      refillMedication,
      deleteMedication,
      formatTime,
      formatSchedule,
      getRefillUrgency,
      getUrgencyClass
    }
  }
}
</script>

<style scoped>
.page-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 32px;
}

.header-content {
  flex: 1;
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

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  border: none;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  text-decoration: none;
  gap: 8px;
}

.btn-primary {
  background: #007aff;
  color: white;
}

.btn-primary:hover {
  background: #0056cc;
  transform: translateY(-1px);
}

.btn-secondary {
  background: #f2f2f7;
  color: #1d1d1f;
  border: 1px solid #e5e5e7;
}

.btn-secondary:hover {
  background: #e5e5e7;
}

.btn-success {
  background: #34c759;
  color: white;
}

.btn-success:hover {
  background: #30a14e;
}

.btn-destructive {
  background: #ff3b30;
  color: white;
}

.btn-destructive:hover {
  background: #d70015;
}

.btn-sm {
  padding: 8px 16px;
  font-size: 0.85rem;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none !important;
}

.btn-icon {
  font-size: 1.1rem;
  font-weight: 400;
}

.btn-loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.btn-loading-spinner.sm {
  width: 12px;
  height: 12px;
}

.btn-success-icon {
  font-weight: 600;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Modal */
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
  max-width: 500px;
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

/* Form Styles */
.form-group {
  margin-bottom: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-label {
  display: block;
  font-size: 0.9rem;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 8px;
}

.form-input, .form-textarea {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e5e5e7;
  border-radius: 10px;
  font-size: 1rem;
  transition: all 0.2s ease;
  background: white;
  font-family: inherit;
}

.form-input:focus, .form-textarea:focus {
  outline: none;
  border-color: #007aff;
  box-shadow: 0 0 0 3px rgba(0, 122, 255, 0.1);
}

.form-input.error {
  border-color: #ff3b30;
  background-color: #fff5f5;
}

.form-textarea {
  resize: vertical;
  min-height: 80px;
}

/* Time Inputs */
.time-inputs {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.time-row {
  display: flex;
  gap: 12px;
  align-items: center;
}

.btn-remove {
  background: #ff3b30;
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.8rem;
  cursor: pointer;
  font-weight: 500;
}

.btn-remove:hover {
  background: #d70015;
}

/* Real-time Feedback */
.real-time-feedback {
  margin-top: 6px;
}

.error-message {
  font-size: 0.8rem;
  color: #ff3b30;
  font-weight: 500;
}

/* Content Card */
.content-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e5e7;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  background: linear-gradient(135deg, #f5f5f7, #ffffff);
  border-bottom: 1px solid #f0f0f0;
}

.card-title {
  font-size: 1.3rem;
  font-weight: 600;
  color: #1d1d1f;
  margin: 0;
}

.card-stats {
  display: flex;
  gap: 16px;
}

.stat {
  font-size: 0.9rem;
  color: #86868b;
  font-weight: 500;
}

.stat-warning {
  color: #ff9500;
  font-weight: 600;
}

.card-content {
  padding: 24px;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px 40px;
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

.pill-bottle-icon {
  width: 32px;
  height: 40px;
  background: #007aff;
  border-radius: 4px;
  position: relative;
}

.pill-bottle-icon::before {
  content: '';
  position: absolute;
  top: -4px;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 6px;
  background: #007aff;
  border-radius: 3px 3px 0 0;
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

/* Medications List */
.medications-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.medication-card {
  background: #fbfbfd;
  border: 1px solid #f0f0f0;
  border-radius: 12px;
  padding: 20px;
  transition: all 0.2s ease;
}

.medication-card:hover {
  border-color: #e5e5e7;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.medication-card.urgent {
  border-color: #ff3b30;
  background: #fff5f5;
}

/* Medication Header */
.med-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.med-title {
  flex: 1;
}

.med-name {
  font-size: 1.2rem;
  font-weight: 600;
  color: #1d1d1f;
  margin: 0 0 4px 0;
}

.med-dosage {
  font-size: 0.9rem;
  color: #86868b;
  font-weight: 500;
}

.med-status {
  flex-shrink: 0;
}

.status-badge {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 600;
}

.status-error {
  background: #ff3b30;
  color: white;
}

.status-warning {
  background: #ff9500;
  color: white;
}

/* Medication Details */
.med-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.detail-label {
  font-size: 0.9rem;
  color: #86868b;
  font-weight: 500;
}

.detail-value {
  font-size: 0.9rem;
  color: #1d1d1f;
  font-weight: 500;
}

.urgency-high {
  color: #ff3b30;
  font-weight: 600;
}

.urgency-medium {
  color: #ff9500;
  font-weight: 600;
}

.urgency-low {
  color: #34c759;
  font-weight: 600;
}

/* Instructions */
.med-instructions {
  padding: 12px;
  background: white;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
  margin-bottom: 16px;
}

.instructions-label {
  font-size: 0.85rem;
  color: #86868b;
  font-weight: 600;
  display: block;
  margin-bottom: 4px;
}

.instructions-text {
  font-size: 0.9rem;
  color: #1d1d1f;
  line-height: 1.4;
}

/* Medication Actions */
.med-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

/* Responsive Design */
@media (max-width: 768px) {
  .page-container {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .page-title {
    font-size: 2rem;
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

  .form-row {
    grid-template-columns: 1fr;
  }

  .med-header {
    flex-direction: column;
    gap: 12px;
  }

  .med-actions {
    justify-content: stretch;
  }

  .med-actions .btn {
    flex: 1;
  }
}
</style>
