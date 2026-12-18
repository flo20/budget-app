import { describe, it, expect } from 'vitest'
import { getCashFlowData, getCashFlowDateRange } from './getCashFlowData'

function expense(date, amount) {
	return { transaction_type: 'expense', transaction_date: date, amount }
}

function income(date, amount) {
	return { transaction_type: 'income', transaction_date: date, amount }
}

describe('getCashFlowData', () => {
	it('throws when endMonth is missing', () => {
		expect(() => getCashFlowData({})).toThrow('endMonth is required')
	})

	it('builds the last 6 months, oldest first, ending at endMonth', () => {
		const { cashFlowData } = getCashFlowData({ endMonth: '2026-06-01' })

		// .map pulls one field out of each month, so we can compare the whole list at once
		expect(cashFlowData.map((month) => month.key)).toEqual([
			'2026-01',
			'2026-02',
			'2026-03',
			'2026-04',
			'2026-05',
			'2026-06',
		])
		expect(cashFlowData[0].month).toBe('JAN') // short, upper-case label
	})

	it('adds up income and expense per month and works out net', () => {
		const { cashFlowData } = getCashFlowData({
			endMonth: '2026-06-01',
			transactions: [
				income('2026-06-01', 3000),
				expense('2026-06-10', 1200),
				expense('2026-06-20', '300'), // string, like Supabase can return
				income('2026-05-01', 2500), // a different month
			],
		})

		const june = cashFlowData.at(-1)
		expect(june).toMatchObject({ income: 3000, expense: 1500, net: 1500 })

		const may = cashFlowData.at(-2)
		expect(may).toMatchObject({ income: 2500, expense: 0, net: 2500 })
	})

	it('rolls back into the previous year when the window crosses January', () => {
		const { cashFlowData } = getCashFlowData({ endMonth: '2026-02-01' })

		expect(cashFlowData.map((month) => month.key)).toEqual([
			'2025-09',
			'2025-10',
			'2025-11',
			'2025-12',
			'2026-01',
			'2026-02',
		])
	})

	it('shows a negative net when spending is more than income', () => {
		const { cashFlowData } = getCashFlowData({
			endMonth: '2026-06-01',
			transactions: [income('2026-06-01', 1000), expense('2026-06-15', 1400)],
		})

		const june = cashFlowData.at(-1)
		expect(june).toMatchObject({ income: 1000, expense: 1400, net: -400 })
	})

	it('ignores transactions outside the 6-month window', () => {
		const { cashFlowData, cashFlowMetrics } = getCashFlowData({
			endMonth: '2026-06-01',
			transactions: [
				expense('2025-12-15', 100),
				expense('2026-03-15', 200),
				expense('2026-07-15', 400),
			],
		})

		expect(cashFlowMetrics.totalExpense).toBe(200)
		expect(cashFlowData).toHaveLength(6)
	})

	it('respects a custom monthsToShow', () => {
		const { cashFlowData } = getCashFlowData({
			endMonth: '2026-06-01',
			monthsToShow: 3,
		})

		expect(cashFlowData.map((month) => month.key)).toEqual([
			'2026-04',
			'2026-05',
			'2026-06',
		])
	})

	it('reports current, previous and total figures in cashFlowMetrics', () => {
		const { cashFlowMetrics } = getCashFlowData({
			endMonth: '2026-06-01',
			transactions: [
				income('2026-06-01', 3200),
				expense('2026-06-10', 1200),
				expense('2026-06-20', '300'),
				income('2026-05-01', 2500),
				expense('2026-04-10', 400),
			],
		})

		expect(cashFlowMetrics).toEqual({
			currentIncome: 3200, // June
			currentExpense: 1500, // June: 1200 + 300
			netCashFlow: 1700, // June: 3200 - 1500
			previousMonthNet: 2500, // May: 2500 - 0
			totalIncome: 5700, // 3200 + 2500
			totalExpense: 1900, // 1500 + 400
		})
	})

	it('reports a previousMonthNet of 0 when only one month is shown', () => {
		const { cashFlowMetrics } = getCashFlowData({
			endMonth: '2026-06-01',
			monthsToShow: 1,
			transactions: [income('2026-06-01', 1000), expense('2026-06-10', 300)],
		})

		expect(cashFlowMetrics.previousMonthNet).toBe(0)
		expect(cashFlowMetrics.netCashFlow).toBe(700)
	})
})

describe('getCashFlowDateRange', () => {
	it('returns a start date 6 months back and an end date one month ahead', () => {
		expect(getCashFlowDateRange('2026-03-01')).toEqual({
			startDate: '2025-10-01',
			endDate: '2026-04-01',
		})
	})
	it('rolls over into the next year in December', () => {
		expect(getCashFlowDateRange('2026-12-01')).toEqual({
			startDate: '2026-07-01',
			endDate: '2027-01-01',
		})
	})

	it('fetches exactly the months that getCashFlowData shows', () => {
		const budgetMonth = '2026-03-01'

		const { startDate, endDate } = getCashFlowDateRange(budgetMonth)
		const { cashFlowData } = getCashFlowData({ endMonth: budgetMonth })

		expect(cashFlowData[0].key).toBe(startDate.slice(0, 7))

		expect(cashFlowData.at(-1).key).toBe('2026-03')
		expect(endDate).toBe('2026-04-01')
	})
})
