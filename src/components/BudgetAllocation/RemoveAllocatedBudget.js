'use client'

import { removeCategoryAllocation } from '@/app/actions/budget-allocations'
import { useFormAction } from '../hooks/useFormActions'
import { FormError } from '@/components/Form'

import styles from './BudgetAllocation.module.scss'

export default function RemoveAllocatedBudget({ category }) {
	const { formAction, isPending, error } = useFormAction(
		removeCategoryAllocation,
	)

	return (
		<form action={formAction}>
			<input
				type="hidden"
				name="budgetId"
				value={category.id}
			/>

			<button
				type="submit"
				className={styles.removeButton}
				disabled={isPending}
				aria-label={`Remove ${category.category} budget`}>
				{isPending ? 'Removing...' : 'Remove'}
			</button>

			<FormError error={error} />
		</form>
	)
}
