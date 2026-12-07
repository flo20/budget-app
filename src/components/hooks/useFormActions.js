'use client'

import { useActionState, useEffect, useEffectEvent } from 'react'

const initialState = {
	success: false,
	error: null,
}

/**
 * The one way client components run a server action.
 *
 * `action` must follow the server action contract:
 *   async (_previousState, formData) => ({ success, error })
 *
 * `onSuccess` runs once per successful submission. It does not need to be
 * wrapped in useCallback: useEffectEvent always calls the latest version
 * without making it an effect dependency.
 */
export function useFormAction(action, onSuccess) {
	const [state, formAction, isPending] = useActionState(action, initialState)

	const handleSuccess = useEffectEvent((result) => {
		onSuccess?.(result)
	})

	// Each submission produces a new `state` object, so this fires exactly
	// once per successful result, never on unrelated re-renders.
	useEffect(() => {
		if (state?.success) {
			handleSuccess(state)
		}
	}, [state])

	return {
		state,
		formAction,
		isPending,
		error: state?.error ?? null,
	}
}
