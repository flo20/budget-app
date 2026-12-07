'use client'

import { useEffect, useId } from 'react'
import { createPortal } from 'react-dom'
import { useIsClient } from '@/components/hooks/useIsClient'
import { ModalTitleContext } from './ModalTitleContext'

import styles from './Modal.module.scss'

export default function Modal({ showModal, closeModal, children }) {
	const isClient = useIsClient()
	const titleId = useId()

	useEffect(() => {
		if (!showModal) return

		const OriginalOverflow = document.body.style.overflow
        const originalHtmlOverflow = document.documentElement.style.overflow

		document.body.style.overflow = 'hidden'
        document.documentElement.style.overflow = 'hidden'

		function handleKeydown(event) {
			if (event.key === 'Escape') {
				closeModal()
			}
		}

		window.addEventListener('keydown', handleKeydown)

		return () => {
			document.body.style.overflow = OriginalOverflow
            document.documentElement.style.overflow = originalHtmlOverflow

			window.removeEventListener('keydown', handleKeydown)
		}
	}, [showModal, closeModal])

	if (!showModal || !isClient) return null
	return createPortal(
		<div
			onClick={closeModal}
			className={styles.overlay}>
			<div
				onClick={(e) => e.stopPropagation()}
				className={styles.dialog}
				role="dialog"
				aria-labelledby={titleId}
				aria-modal="true">
				<ModalTitleContext.Provider value={titleId}>
					{children}
				</ModalTitleContext.Provider>
			</div>
		</div>,
		document.body,
	)
}
