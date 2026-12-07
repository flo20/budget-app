'use client'

import { useModal, MODALS } from '@/app/providers/GlobalProvider'

import styles from './NewEntryForm.module.scss'

export default function QuickEntryButton() {
	const { open } = useModal(MODALS.ENTRY)
	return (
		<button
			type="button"
			onClick={open}
			className={styles.quickEntryButton}>
			<span>＋</span>
			Quick Entry
		</button>
	)
}
