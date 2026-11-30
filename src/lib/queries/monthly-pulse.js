import 'server-only'

import { requireUser } from '../auth/require-user'
import { getPeriodRange } from '../constants/periods'

function getNextMonthStart(budgetMonth) {
	const [year, month] = budgetMonth.split('-').map(Number)

	/*
	 * JavaScript months are zero-based.
	 * Passing the current one-based month produces
	 * the first day of the next month.
	 */
	return new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10)
}

export async function getMonthlyPulse(budgetMonth,period) {
	const { supabase, user } = await requireUser()

	if (!/^\d{4}-(0[1-9]|1[0-2])-01$/.test(budgetMonth)) {
		throw new Error('A valid month is required.')
	}

    const { start, end } = getPeriodRange(period, budgetMonth)

    let transactionsQuery = supabase
			.from('transactions')
			.select('id, amount, transaction_type, transaction_date')
			.eq('user_id', user.id)

	if (start) transactionsQuery = transactionsQuery.gte('transaction_date', start)
    if (end) transactionsQuery = transactionsQuery.lt('transaction_date', end)

	const [transactionsResult, assetsResult, liabilitiesResult] =
		await Promise.all([
			transactionsQuery,
			supabase
				.from('assets')
				.select(
					`
				id,
				current_value
			`,
				)
				.eq('user_id', user.id),

			supabase
				.from('liabilities')
				.select(
					`
				id,
				current_balance
			`,
				)
				.eq('user_id', user.id),
		])

	if (transactionsResult.error) {
		console.error(
			'Unable to retrieve pulse transactions:',
			transactionsResult.error,
		)

		throw new Error('Unable to retrieve monthly transactions.')
	}

	if (assetsResult.error) {
		console.error('Unable to retrieve pulse assets:', assetsResult.error)

		throw new Error('Unable to retrieve assets.')
	}

	if (liabilitiesResult.error) {
		console.error(
			'Unable to retrieve pulse liabilities:',
			liabilitiesResult.error,
		)

		throw new Error('Unable to retrieve liabilities.')
	}

	return {
		transactions: transactionsResult.data ?? [],
		assets: assetsResult.data ?? [],
		liabilities: liabilitiesResult.data ?? [],
	}
}
