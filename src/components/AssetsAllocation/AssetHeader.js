'use client'

import { useModal, MODALS } from '@/app/providers/GlobalProvider'
import { Plus } from 'lucide-react'

import AssetForm from './AssetForm'
import Modal from '../Modal/Modal'

import styles from './AssetAllocation.module.scss'

export default function AssetHeader() {
	const { isOpen, open, close } = useModal(MODALS.ASSET)

	return (
		<>
			<header className={styles.header}>
				<h5>Asset Allocation</h5>
				<button
					type="button"
					className={styles.addButton}
					onClick={open}>
					<Plus />
					<span>Asset</span>
				</button>
			</header>
			<Modal
				showModal={isOpen}
				closeModal={close}>
				<AssetForm />
			</Modal>
		</>
	)
}
