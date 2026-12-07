'use client'

import { createContext, useContext } from 'react'

// Holds the id that the open Modal's `aria-labelledby` points to.
// null outside a Modal, so headings elsewhere get no id.
export const ModalTitleContext = createContext(null)

export function useModalTitleId() {
	return useContext(ModalTitleContext)
}
