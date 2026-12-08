import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { getSpendingPaceData } from './getSpendingPaceData'

// Small "factory" helpers: they build test rows in the shape Supabase returns,
// so each test only spells out the parts it cares about.
function expense(date, amount) {
	return { transaction_type: 'expense', transaction_date: date, amount }
}

function income(date, amount) {
	return { transaction_type: 'income', transaction_date: date, amount }
}

describe('getSpendingPaceData', () => {
	beforeEach(() => {
		vi.useFakeTimers()
		vi.setSystemTime(new Date('2026-03-10T12:00:00Z')) // "today" is 10 March 2026
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('throws when budgetMonth is missing', () => {
		expect(() => getSpendingPaceData({})).toThrow('budgetMonth is required')
	})

	describe('current month', () => {
		const input = {
			budgetMonth: '2026-03-01',
			categoryBudgets: [{ monthly_limit: '3000' }, { monthly_limit: '100' }],
			transactions: [
				income('2026-03-01', 2000), // should be ignored: not an expense
				expense('2026-03-02', 100),
				expense('2026-03-05', 50),
			],
		}

		it('counts only expenses in total spent', () => {
			const { paceMetrics } = getSpendingPaceData(input)

			expect(paceMetrics.totalSpent).toBe(150)
			expect(paceMetrics.monthlyBudget).toBe(3100)
		})

		it('builds one data point per day of the month', () => {
			const { spendingPaceData } = getSpendingPaceData(input)

			expect(spendingPaceData).toHaveLength(31) // March has 31 days
		})

		it('shows actual spending up to today and nothing after', () => {
			const { spendingPaceData } = getSpendingPaceData(input)

			// Arrays start at 0, so day 1 is [0], day 10 is [9], and so on
			expect(spendingPaceData[0].actual).toBe(0) // day 1: nothing spent yet
			expect(spendingPaceData[1].actual).toBe(100) // day 2
			expect(spendingPaceData[9].actual).toBe(150) // day 10 (today)
			expect(spendingPaceData[10].actual).toBeNull() // day 11: the future
		})

		it('starts the forecast today, joined to the actual line', () => {
			const { spendingPaceData } = getSpendingPaceData(input)

			expect(spendingPaceData[8].forecast).toBeNull() // day 9: before today
			expect(spendingPaceData[9].forecast).toBe(150) // day 10: same as actual
			expect(spendingPaceData[10].forecast).toBe(165) // day 11: 150 + one day at 15/day
		})

		it('projects month-end spending from the daily average', () => {
			const { paceMetrics, spendingPaceData } = getSpendingPaceData(input)

			// 150 spent over 10 days = 15/day, times 31 days = 465
			expect(paceMetrics.projectedSpending).toBe(465)
			// The forecast line should end at the same number
			expect(spendingPaceData.at(-1).forecast).toBe(465)
		})

		it('works out a safe daily spend for the rest of the month', () => {
			const { paceMetrics } = getSpendingPaceData(input)

			// (3100 - 150) left, spread over 22 remaining days
			expect(paceMetrics.safePerDay).toBeCloseTo(134.09, 2)
		})

		it('spreads the budget pace evenly: day 1 is 100, day 31 is 3100', () => {
			const { spendingPaceData } = getSpendingPaceData(input)

			expect(spendingPaceData[0].budgetPace).toBe(100) // day 1
			expect(spendingPaceData[14].budgetPace).toBe(1500) // day 15
			expect(spendingPaceData.at(-1).budgetPace).toBe(3100)
		})

		it('counts only unpaid pinned payments as upcoming bills', () => {
			const inputWithBills = {
				...input,
				pinnedPayments: [
					{ amount: 50, is_paid: false },
					{ amount: '30', is_paid: false }, // string, like Supabase can return
					{ amount: 200, is_paid: true }, // already paid: must be ignored
				],
			}

			const { paceMetrics } = getSpendingPaceData(inputWithBills)

			expect(paceMetrics.upcomingBills).toBe(80)
			expect(paceMetrics.totalSpent).toBe(150) // bills don't count as money spent
		})

		it('treats the whole remaining budget as safe to spend on the last day', () => {
			vi.setSystemTime(new Date('2026-03-31T12:00:00Z'))

			const lastDayInput = {
				budgetMonth: '2026-03-01',
				categoryBudgets: [{ monthly_limit: 1000 }],
				transactions: [expense('2026-03-05', 500)], // 500 left
			}

			const { paceMetrics } = getSpendingPaceData(lastDayInput)

			expect(paceMetrics.safePerDay).toBe(500)
		})
	})

	describe('past month', () => {
		it('shows the full month of actuals and no forecast', () => {
			const { spendingPaceData, paceMetrics } = getSpendingPaceData({
				budgetMonth: '2026-02-01',
				transactions: [expense('2026-02-14', 80)],
			})

			expect(spendingPaceData).toHaveLength(28) // February 2026
			expect(spendingPaceData.every((point) => point.actual !== null)).toBe(
				true,
			)
			expect(spendingPaceData.every((point) => point.forecast === null)).toBe(
				true,
			)
			expect(paceMetrics.projectedSpending).toBe(80)
			expect(paceMetrics.safePerDay).toBe(0)
		})

		it('has 29 days for February in a leap year', () => {
			vi.setSystemTime(new Date('2028-03-15T12:00:00Z'))

			const input = {
				budgetMonth: '2028-02-01',
				transactions: [expense('2028-02-29', 40)],
			}

			const { spendingPaceData, meta } = getSpendingPaceData(input)

			expect(spendingPaceData).toHaveLength(29)
			expect(meta.daysInMonth).toBe(29)
			expect(meta.isPastMonth).toBe(true)
			expect(spendingPaceData.at(-1).day).toBe(29)
			expect(spendingPaceData.at(-1).actual).toBe(40)
		})
	})

	describe('future month', () => {
		it('has no actual or forecast line, but still shows the budget pace', () => {
			const input = {
				budgetMonth: '2026-04-01',
				categoryBudgets: [{ monthly_limit: 3000 }],
			}

			const { spendingPaceData } = getSpendingPaceData(input)

			expect(spendingPaceData).toHaveLength(30) // April has 30 days
			expect(spendingPaceData.every((point) => point.actual === null)).toBe(
				true,
			)
			expect(spendingPaceData.every((point) => point.forecast === null)).toBe(
				true,
			)
			expect(spendingPaceData[0].budgetPace).toBe(100) // day 1
			expect(spendingPaceData.at(-1).budgetPace).toBe(3000) // day 30, the last day
		})
	})
})
