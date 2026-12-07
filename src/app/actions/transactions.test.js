import { describe, it, expect, vi, beforeEach } from 'vitest'

// Replace the real modules with fakes. vi.mock calls are moved to the top
// of the file automatically, so they apply before the imports below.
vi.mock('@/lib/auth/require-user', () => ({ requireUser: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

import { requireUser } from '@/lib/auth/require-user'
import { revalidatePath } from 'next/cache'
import { createTransactions } from './transactions'

// Helper: build a FormData object the way a submitted <form> would
function makeFormData(fields) {
	const formData = new FormData()
	for (const [key, value] of Object.entries(fields)) {
		formData.set(key, value)
	}
	return formData
}

const validExpense = {
	source: 'Tesco',
	amount: '25.50',
	transactionType: 'expense',
	category: 'Groceries',
	expenseType: 'variable',
	transactionDate: '2026-03-10',
}

describe('createTransactions', () => {
	let insert

	beforeEach(() => {
		vi.clearAllMocks() // reset call history between tests

		// A fake Supabase client: supabase.from('...').insert(...) resolves with no error
		insert = vi.fn().mockResolvedValue({ error: null })
		const supabase = { from: vi.fn(() => ({ insert })) }

		requireUser.mockResolvedValue({ supabase, user: { id: 'user-1' } })
	})

	it('rejects a missing source without touching the database', async () => {
		const result = await createTransactions(
			null,
			makeFormData({ ...validExpense, source: '' }),
		)

		expect(result).toEqual({
			success: false,
			error: 'A merchant or income source is required.',
		})
		expect(insert).not.toHaveBeenCalled()
	})

	it('rejects a negative amount', async () => {
		const result = await createTransactions(
			null,
			makeFormData({ ...validExpense, amount: '-5' }),
		)

		expect(result.success).toBe(false)
		expect(result.error).toBe('Enter a valid amount.')
	})

	it('saves a valid expense for the signed-in user', async () => {
		const result = await createTransactions(null, makeFormData(validExpense))

		expect(result).toEqual({ success: true, error: null })
		expect(insert).toHaveBeenCalledWith(
			expect.objectContaining({
				user_id: 'user-1',
				amount: 25.5,
				category: 'Groceries',
			}),
		)
		expect(revalidatePath).toHaveBeenCalledWith('/dashboard')
	})

	it('returns a friendly error when the database fails', async () => {
		insert.mockResolvedValue({ error: { message: 'boom' } })

		const result = await createTransactions(null, makeFormData(validExpense))

		expect(result).toEqual({
			success: false,
			error: 'Unable to save the entry.',
		})
	})
})
