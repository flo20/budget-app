'use client'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

// false during server render and hydration, true once running in the browser.
// Use it to gate anything that differs between server and client
// (portals to document.body, the theme icon read from localStorage).
export function useIsClient() {
	return useSyncExternalStore(
		subscribe,
		() => true,
		() => false,
	)
}
