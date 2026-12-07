import { describe, it, expect, vi, afterEach } from 'vitest'
import { normalizeMonth, toBudgetMonth, changeMonth } from './month'

describe('changeMonth', () => {
	it('moves forward one month', () => {
		expect(changeMonth('2026-03', 1)).toBe('2026-04')
	})

	it('rolls back into the previous year', () => {
		expect(changeMonth('2026-01', -1)).toBe('2025-12')
	})

	it('rolls forward into the next year', () => {
		expect(changeMonth('2026-12', 1)).toBe('2027-01')
	})
})

describe('toBudgetMonth', () => {
	it('turns YYYY-MM into the first day of that month', () => {
		expect(toBudgetMonth('2026-03')).toBe('2026-03-01')
	})

	it('throws on an invalid month', () => {
		expect(() => toBudgetMonth('2026-13')).toThrow()
	})
})

describe('normalizeMonth', () => {
	afterEach(() => {
		vi.useRealTimers() // put the real clock back after each test
	})

	it('keeps a valid month as-is', () => {
		expect(normalizeMonth('2026-05')).toBe('2026-05')
	})

	it('falls back to the current month when the value is invalid', () => {
		vi.useFakeTimers()
		vi.setSystemTime(new Date('2026-03-15T12:00:00Z')) // pretend "today" is 15 March

		expect(normalizeMonth('garbage')).toBe('2026-03')
		expect(normalizeMonth(undefined)).toBe('2026-03')
	})
})
