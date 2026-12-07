import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

// Run every test as if the computer were in the UTC timezone,
// so date tests give the same result on any machine.
process.env.TZ = 'UTC'

export default defineConfig({
	resolve: {
		alias: {
			// Teach Vitest what "@/..." means, same as jsconfig.json does for Next.
			'@': fileURLToPath(new URL('./src', import.meta.url)),
			// "server-only" throws an error outside Next's server.
			// In tests, swap it for an empty file.
			'server-only': fileURLToPath(
				new URL('./src/test/empty.js', import.meta.url),
			),
		},
	},
	test: {
		environment: 'node',
	},
})
