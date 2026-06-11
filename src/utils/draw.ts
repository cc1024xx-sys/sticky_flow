import type { DrawFilters, SOPNote } from '../types'

export function filterNotes(notes: SOPNote[], filters: DrawFilters): SOPNote[] {
  return notes.filter((note) => {
    if (filters.timeTag && !note.timeTags.includes(filters.timeTag)) return false
    if (filters.energyTag && !note.energyTags.includes(filters.energyTag)) return false
    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(note.category)
    ) {
      return false
    }
    return true
  })
}

export function drawRandomNote(notes: SOPNote[], filters: DrawFilters): SOPNote | null {
  const eligible = filterNotes(notes, filters)
  if (eligible.length === 0) return null
  const index = Math.floor(Math.random() * eligible.length)
  return eligible[index]
}
