import { format, parse, isValid } from 'date-fns'

// Format time for display
export const formatTime = (timeString) => {
  try {
    if (!timeString) return 'Invalid time'

    // Handle both "08:00" and "8:00 AM" formats
    let timeToParse = timeString
    if (timeString.includes(':')) {
      const [hours, minutes] = timeString.split(':')
      timeToParse = `${hours.padStart(2, '0')}:${minutes}`
    }

    const time = parse(timeToParse, 'HH:mm', new Date())
    return isValid(time) ? format(time, 'h:mm a') : timeString
  } catch {
    return timeString
  }
}

// Generate unique ID
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// Check if date is today
export const isToday = (date) => {
  try {
    const today = new Date()
    const compareDate = new Date(date)
    return compareDate.toDateString() === today.toDateString()
  } catch {
    return false
  }
}

// Validate time format
export const isValidTime = (timeString) => {
  return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(timeString)
}

// Get time slot category
export const getTimeSlotCategory = (timeString) => {
  const hour = parseInt(timeString.split(':')[0])
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  if (hour < 21) return 'evening'
  return 'night'
}
