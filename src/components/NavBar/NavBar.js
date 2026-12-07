'use client'

import Link from 'next/link'

import { useState } from 'react'
import { useTheme, useModal, MODALS } from '@/app/providers/GlobalProvider'
import { useIsClient } from '@/components/hooks/useIsClient'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

import { SunIcon, MoonIcon } from 'lucide-react'

import { NAV_ITEMS } from '@/lib/constants/navbar'

import NewEntryForm from '../NewEntry/NewEntryForm'
import Modal from '../Modal/Modal'
import Profile from './Profile'
import Logo from '../Logo/Logo'

import styles from './NavBar.module.scss'

export default function NavBar({ user, categories }) {
	const [activeSection, setActiveSection] = useState('overview')

	const pathname = usePathname()
	const isAuthPage = pathname === '/signin' || pathname === '/signup'
	const isDashboardPage = pathname.startsWith('/dashboard')

	const { theme, toggleTheme } = useTheme()
	const entryModal = useModal(MODALS.ENTRY)
	const isClient = useIsClient()

	const router = useRouter()

	async function handleLogout() {
		const supabase = createClient()
		const { error } = await supabase.auth.signOut()
		if (error) {
			console.error('Unable to sign out:', error)
			return
		}
		router.replace('/')
		router.refresh()
	}

	return (
		<>
			<nav className={styles.navbar}>
				<div className={styles.flex}>
					<Link
						href={isDashboardPage ? '/dashboard' : '/'}
						className={styles.brand}
						aria-label="Tally home">
						<div className={styles.logoWrapper}>
							<Logo />
						</div>
					</Link>
					{isDashboardPage ? (
						<>
							<ul className={styles.flexMainNav}>
								{NAV_ITEMS.map((item) => (
									<li key={item.id}>
										<a
											href={`#${item.id}`}
											className={styles.navItem}
											data-active={activeSection === item.id ? '' : undefined}
											aria-current={
												activeSection === item.id ? 'page' : undefined
											}
											onClick={() => setActiveSection(item.id)}>
											{item.label}
										</a>
									</li>
								))}
							</ul>
							<div className={styles.actions}>
								<button
									type="button"
									onClick={entryModal.open}
									className={styles.newEntryButton}>
									<span className={styles.newEntryIcon}>＋</span>
									<span className={styles.newEntryText}>New Entry</span>
								</button>
								<div className={styles.actionDivider} />
								<button
									onClick={toggleTheme}
									className={styles.themeButton}
									aria-label="Toggle theme">
									{isClient ? (
										theme === 'light' ? (
											<MoonIcon />
										) : (
											<SunIcon />
										)
									) : null}
								</button>
								<Profile
									user={user}
									handleLogout={handleLogout}
								/>
							</div>
						</>
					) : (
						<div className={styles.actions}>
							<button
								onClick={toggleTheme}
								className={styles.themeButton}
								aria-label="Toggle theme">
								{isClient ? (
									theme === 'light' ? (
										<MoonIcon />
									) : (
										<SunIcon />
									)
								) : null}
							</button>

							{!isAuthPage && (
								<>
									<Link
										href="/signin"
										className={styles.signButton}>
										SIGN IN
									</Link>

									<Link
										href="/signup"
										className={styles.startButton}>
										GET STARTED
									</Link>
								</>
							)}
						</div>
					)}
				</div>
			</nav>
			{isDashboardPage && (
				<Modal
					showModal={entryModal.isOpen}
					closeModal={entryModal.close}>
					<NewEntryForm
						closeModal={entryModal.close}
						categories={categories}
					/>
				</Modal>
			)}
		</>
	)
}
