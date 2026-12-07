'use client'

import { X } from 'lucide-react'
import { useModalTitleId } from '@/components/Modal/ModalTitleContext'

import styles from './Form.module.scss'

export default function FormHeader({ title, description, onClose }) {
	// Inside a Modal this is the id the dialog's aria-labelledby points to,
	// so screen readers announce e.g. "New Asset, dialog". Elsewhere it's null.
	const titleId = useModalTitleId()

	return (
		<header className={styles.formHeader}>
			<div className={styles.formHeaderContent}>
				<h2 id={titleId ?? undefined}>{title}</h2>

				{description && <p>{description}</p>}
			</div>

			{onClose && (
				<button
					type="button"
					className={styles.closeButton}
					onClick={onClose}
					aria-label="Close">
					<X />
				</button>
			)}
		</header>
	)
}
