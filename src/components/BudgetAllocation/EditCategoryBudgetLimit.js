'use client'

import { useState } from 'react'
import { Check, Pencil, X } from 'lucide-react'
import { updateCategoryBudget } from '@/app/actions/budget-allocations'
import { useFormAction } from '../hooks/useFormActions'

import styles from './BudgetAllocation.module.scss'

export default function EditCategoryBudgetLimit({ category }) {
	const [isEditing, setIsEditing] = useState(false)

	if (isEditing) {
		return (
			<EditLimitForm
				category={category}
				onDone={() => setIsEditing(false)}
			/>
		)
	}

	return (
		<button
			type="button"
			className={styles.editButton}
			onClick={() => setIsEditing(true)}
			aria-label={`Edit ${category.category} monthly limit`}>
			<Pencil />
		</button>
	)
}

// Mounted only while editing, so every edit starts with a clean action state.
function EditLimitForm({ category, onDone }) {
	const [draft, setDraft] = useState(category.limit)

	const { formAction, isPending, error } = useFormAction(
		updateCategoryBudget,
		onDone,
	)

	function handleKeyDown(event) {
		if (event.key === 'Escape' && !isPending) {
			onDone()
		}
	}

	return (
		<form
			action={formAction}
			className={styles.editForm}>
			<input
				type="hidden"
				name="budgetId"
				value={category.id}
			/>

			<input
				id={category.id}
				name="monthlyLimit"
				type="number"
				value={draft}
				onChange={(event) => setDraft(event.target.value)}
				onKeyDown={handleKeyDown}
				min="0.01"
				step="0.01"
				disabled={isPending}
				required
				autoFocus
				aria-label={`${category.category} monthly limit`}
			/>

			<button
				type="submit"
				disabled={isPending}
				aria-label="Save monthly limit">
				<Check />
			</button>

			<button
				type="button"
				onClick={onDone}
				disabled={isPending}
				aria-label="Cancel editing">
				<X />
			</button>

			{error && <p role="alert">{error}</p>}
		</form>
	)
}
