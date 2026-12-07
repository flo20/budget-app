'use client'

import { Plus } from 'lucide-react'

import { useModal, MODALS } from '@/app/providers/GlobalProvider'
import LiabilitiesForm from './LiabilitiesForm'
import Modal from '../Modal/Modal'

import styles from './Liabilities.module.scss'

export default function LiabilitiesHeader() {
	const { isOpen, open, close } = useModal(MODALS.LIABILITY)

	return (
		<>
			<header className={styles.header}>
				<h5>Liabilities</h5>
				<button
					type="button"
					className={styles.addButton}
					onClick={open}>
					<Plus />
					<span>Liability</span>
				</button>
			</header>
			<Modal
				showModal={isOpen}
				closeModal={close}>
				<LiabilitiesForm />
			</Modal>
		</>
	)
}
