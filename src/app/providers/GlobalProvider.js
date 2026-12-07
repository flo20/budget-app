'use client'

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from 'react'

// Every modal in the app has a name here. Adding a modal = adding one line.
export const MODALS = Object.freeze({
	ENTRY: 'entry',
	LIABILITY: 'liability',
	PINNED: 'pinned',
	ASSET: 'asset',
	GOAL: 'goal',
})

// Two separate contexts: a theme change only re-renders theme consumers,
// and opening a modal only re-renders modal consumers.
const ThemeContext = createContext(null)
const ModalContext = createContext(null)

function getInitialTheme() {
	if (typeof window === 'undefined') {
		return 'light'
	}
	try {
		const theme = document.documentElement.getAttribute('data-theme')
		return theme === 'dark' ? 'dark' : 'light'
	} catch (_) {
		return 'light'
	}
}

function ThemeProvider({ children }) {
	const [theme, setTheme] = useState(getInitialTheme)

	useEffect(() => {
		document.documentElement.setAttribute('data-theme', theme)

		try {
			localStorage.setItem('theme', theme)
		} catch (_) {}
	}, [theme])

	const toggleTheme = useCallback(
		() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light')),
		[],
	)

	// useMemo keeps the same object between renders unless `theme` changes,
	// so consumers don't re-render just because this provider did.
	const value = useMemo(
		() => ({ theme, setTheme, toggleTheme }),
		[theme, toggleTheme],
	)

	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

function ModalProvider({ children }) {
	const [activeModal, setActiveModal] = useState(null)

	const openModal = useCallback((name) => setActiveModal(name), [])

	// Only closes `name` if it is the open one, so a stale close call
	// from one modal can never shut a different modal.
	const closeModal = useCallback(
		(name) =>
			setActiveModal((current) => (current === name ? null : current)),
		[],
	)

	const value = useMemo(
		() => ({ activeModal, openModal, closeModal }),
		[activeModal, openModal, closeModal],
	)

	return <ModalContext.Provider value={value}>{children}</ModalContext.Provider>
}

export default function GlobalProvider({ children }) {
	return (
		<ThemeProvider>
			<ModalProvider>{children}</ModalProvider>
		</ThemeProvider>
	)
}

export function useTheme() {
	const context = useContext(ThemeContext)
	if (!context) throw new Error('useTheme must be inside <GlobalProvider>')
	return context
}

// Usage: const { isOpen, open, close } = useModal(MODALS.ASSET)
export function useModal(name) {
	const context = useContext(ModalContext)
	if (!context) throw new Error('useModal must be inside <GlobalProvider>')

	// A typo like MODALS.ASSETS is `undefined` in plain JS, and every mistyped
	// modal would then share that "name". Fail loudly in development instead.
	if (
		process.env.NODE_ENV !== 'production' &&
		!Object.values(MODALS).includes(name)
	) {
		throw new Error(`useModal: unknown modal name "${name}". Add it to MODALS.`)
	}

	const { activeModal, openModal, closeModal } = context

	// Stable references: safe to use as useEffect dependencies
	// (Modal's Escape listener, useFormAction's onSuccess).
	const open = useCallback(() => openModal(name), [openModal, name])
	const close = useCallback(() => closeModal(name), [closeModal, name])

	return { isOpen: activeModal === name, open, close }
}
