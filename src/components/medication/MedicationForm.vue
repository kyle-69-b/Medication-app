<template>
  <form @submit.prevent="handleSubmit" class="medication-form">
    <div class="form-header">
      <h3>{{ isEditing ? 'Edit Medication' : 'Add New Medication' }}</h3>
    </div>

    <div class="form-grid">
      <!-- Medication Name -->
      <BaseInput
        label="Medication Name *"
        v-model="formData.name"
        :error="errors.name"
        placeholder="e.g., Lisinopril"
        required
      />

      <!-- Dosage -->
      <BaseInput
        label="Dosage *"
        v-model="formData.dosage"
        :error="errors.dosage"
        placeholder="e.g., 10mg"
        required
      />

      <!-- Form -->
      <BaseSelect
        label="Form"
        v-model="formData.form"
        :options="formOptions"
        :error="errors.form"
      />

      <!-- Quantity -->
      <BaseInput
        label="Current Quantity"
        v-model="formData.pillsRemaining"
        type="number"
        min="0"
        :error="errors.pillsRemaining"
      />
    </div>

    <!-- Schedule Section -->
    <div class="form-section">
      <h4>Dosage Schedule</h4>
      <div class="schedule-options">
        <label v-for="option in scheduleOptions" :key="option.value"
               class="schedule-option">
          <input
            type="checkbox"
            :value="option.value"
            v-model="formData.schedule"
            :disabled="option.value === 'custom' && formData.schedule.includes('custom')"
          >
          {{ option.label }}
        </label>
      </div>

      <!-- Custom Times -->
      <div v-if="formData.schedule.includes('custom')" class="custom-times">
        <div v-for="(time, index) in formData.customTimes" :key="index"
             class="time-input-group">
          <TimePicker v-model="formData.customTimes[index]" />
          <button
            type="button"
            @click="removeCustomTime(index)"
            class="btn-remove-time"
            v-if="formData.customTimes.length > 1"
          >
            ×
          </button>
        </div>
        <button type="button" @click="addCustomTime" class="btn-add-time">
          + Add Another Time
        </button>
      </div>
    </div>

    <!-- Instructions -->
    <div class="form-section">
      <h4>Special Instructions</h4>
      <textarea
        v-model="formData.instructions"
        placeholder="Take with food, avoid alcohol, special storage instructions..."
        rows="3"
      ></textarea>
    </div>

    <!-- Form Actions -->
    <div class="form-actions">
      <button type="button" @click="$emit('cancel')" class="btn-secondary">
        Cancel
      </button>
      <button type="submit" :disabled="isSubmitting" class="btn-primary">
        {{ isSubmitting ? 'Saving...' : (isEditing ? 'Update' : 'Add Medication') }}
      </button>
    </div>
  </form>
</template>

<script>
import { ref, reactive, watch } from 'vue'
import BaseInput from '@/components/forms/BaseInput.vue'
import BaseSelect from '@/components/forms/BaseSelect.vue'
import TimePicker from '@/components/forms/TimePicker.vue'
import { useValidation } from '@/composables/useValidation'

export default {
  name: 'MedicationForm',
  components: {
    BaseInput,
    BaseSelect,
    TimePicker
  },
  props: {
    medication: {
      type: Object,
      default: null
    }
  },
  emits: ['submit', 'cancel'],
  setup(props, { emit }) {
    const isEditing = ref(!!props.medication)
    const isSubmitting = ref(false)

    const formData = reactive({
      name: '',
      dosage: '',
      form: 'tablet',
      pillsRemaining: 30,
      schedule: ['morning'],
      customTimes: ['08:00'],
      instructions: '',
      refillThreshold: 7,
      isActive: true
    })

    const { errors, validate, resetValidation } = useValidation()

    const formOptions = [
      { value: 'tablet', label: 'Tablet' },
      { value: 'capsule', label: 'Capsule' },
      { value: 'liquid', label: 'Liquid' },
      { value: 'injection', label: 'Injection' },
      { value: 'cream', label: 'Cream/Ointment' },
      { value: 'inhaler', label: 'Inhaler' }
    ]

    const scheduleOptions = [
      { value: 'morning', label: 'Morning' },
      { value: 'afternoon', label: 'Afternoon' },
      { value: 'evening', label: 'Evening' },
      { value: 'bedtime', label: 'Bedtime' },
      { value: 'custom', label: 'Custom Times' }
    ]

    // Initialize form if editing
    if (props.medication) {
      Object.assign(formData, props.medication)
    }

    const addCustomTime = () => {
      formData.customTimes.push('08:00')
    }

    const removeCustomTime = (index) => {
      formData.customTimes.splice(index, 1)
    }

    const handleSubmit = async () => {
      const isValid = validate(formData, {
        name: { required: true, minLength: 2 },
        dosage: { required: true },
        pillsRemaining: { min: 0 }
      })

      if (!isValid) return

      isSubmitting.value = true

      try {
        // Process schedule times
        const processedData = {
          ...formData,
          schedule: processSchedule(formData.schedule, formData.customTimes)
        }

        emit('submit', processedData)
      } catch (error) {
        console.error('Error submitting form:', error)
      } finally {
        isSubmitting.value = false
      }
    }

    const processSchedule = (schedule, customTimes) => {
      if (schedule.includes('custom')) {
        return customTimes
      }

      const timeMap = {
        morning: '08:00',
        afternoon: '13:00',
        evening: '18:00',
        bedtime: '22:00'
      }

      return schedule.map(time => timeMap[time] || time)
    }

    return {
      isEditing,
      isSubmitting,
      formData,
      errors,
      formOptions,
      scheduleOptions,
      addCustomTime,
      removeCustomTime,
      handleSubmit
    }
  }
}
</script>

<style scoped>
.medication-form {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.form-header {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e2e8f0;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
}

.form-section {
  margin-bottom: 24px;
}

.form-section h4 {
  margin-bottom: 12px;
  color: #374151;
}

.schedule-options {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.schedule-option {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.custom-times {
  border-left: 3px solid #3b82f6;
  padding-left: 16px;
}

.time-input-group {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.btn-remove-time {
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 4px;
  width: 24px;
  height: 24px;
  cursor: pointer;
}

.btn-add-time {
  background: #f3f4f6;
  border: 1px dashed #d1d5db;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #e2e8f0;
}

.btn-primary {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
}

.btn-primary:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}
</style>
