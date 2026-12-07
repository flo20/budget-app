import { describe, it, expect } from 'vitest'
import { buildBudgetSummary } from './budget-summary'

describe('buildBudgetSummary', () => {
	it('adds up spending per budgeted category', () => {
		// Arrange: build the input in the same shape Supabase returns rows
		const budgets = [{ id: 1, category: 'Groceries', monthly_limit: '200' }]
		const transactions = [
			{ category: 'Groceries', amount: '100' },
			{ category: 'Groceries', amount: '50' },
		]

		// Act
		const summary = buildBudgetSummary(budgets, transactions)

		// Assert
		const groceries = summary.categories[0]
		expect(groceries.spent).toBe(150)
		expect(groceries.remaining).toBe(50)
		expect(groceries.percentageUsed).toBe(75)
		expect(groceries.status).toBe('healthy')
	})

	it('lists spending in categories without a budget separately', () => {
		const budgets = [{ id: 1, category: 'Groceries', monthly_limit: 200 }]
		const transactions = [
			{ category: 'Groceries', amount: 50 },
			{ category: 'Coffee', amount: 20 },
		]

		const summary = buildBudgetSummary(budgets, transactions)

		expect(summary.unallocatedCategories).toEqual([
			{ category: 'Coffee', spent: 20 },
		])
		expect(summary.totalSpend).toBe(70)
	})

	it('marks a category as over budget', () => {
		const budgets = [{ id: 1, category: 'Dining', monthly_limit: 100 }]
		const transactions = [{ category: 'Dining', amount: 130 }]

		const summary = buildBudgetSummary(budgets, transactions)

		expect(summary.categories[0].status).toBe('over')
		expect(summary.categories[0].overBudgetAmount).toBe(30)
	})

	it('marks a category as warning when 80% or more is used', () => {
		const budgets = [{ id: 1, category: 'Dining', monthly_limit: 100 }]
		const transactions = [{ category: 'Dining', amount: 85 }]

		const summary = buildBudgetSummary(budgets, transactions)

		expect(summary.categories[0].status).toBe('warning')
		expect(summary.categories[0].percentageUsed).toBe(85)
		expect(summary.categories[0].remaining).toBe(15)
	})

	it('treats spending that adds up to the limit as full, even with decimals', () => {
		const budgets = [{ id: 1, category: 'Dining', monthly_limit: 0.3 }]
		const transactions = [
			{ category: 'Dining', amount: 0.1 },
			{ category: 'Dining', amount: 0.2 },
		]

		const summary = buildBudgetSummary(budgets, transactions)

		expect(summary.categories[0].status).toBe('full')
	})

	it('handles a month with no budgets and no transactions', () => {
		const summary = buildBudgetSummary([], [])

		expect(summary.totalSpend).toBe(0)
		expect(summary.overallPercentage).toBe(0)
	})
})
