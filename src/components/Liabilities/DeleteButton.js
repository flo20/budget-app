'use client'

import { deleteLiability } from '@/app/actions/liabilities'
import { useFormAction } from '../hooks/useFormActions'
import { FormError } from '@/components/Form'

import { Trash2 } from 'lucide-react'

import styles from './Liabilities.module.scss'

export default function DeleteButton({ liability }) {
	const { formAction, isPending, error } = useFormAction(deleteLiability)

	return (
		<form
			action={formAction}
			className={styles.deleteForm}>
			<input
				type="hidden"
				name="liabilityId"
				value={liability.id}
			/>

			<button
				type="submit"
				className={styles.deleteButton}
				disabled={isPending}
				aria-label={`Delete ${liability.name}`}>
				<Trash2 />
			</button>

			<FormError error={error} />
		</form>
	)
}
