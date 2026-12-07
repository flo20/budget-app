import { describe, it, expect } from 'vitest'
import { roundToCents } from './number'

describe('roundToCents', () => {
	it('removes floating-point noise', () => {
		expect(roundToCents(0.1 + 0.2)).toBe(0.3)
	})

	it('leaves whole numbers alone', () => {
		expect(roundToCents(42)).toBe(42)
	})
})

