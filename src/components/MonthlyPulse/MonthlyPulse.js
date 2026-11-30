import { getMonthlyPulse } from '@/lib/queries/monthly-pulse'
import { buildMonthlyPulseSummary } from '@/lib/dashboard/monthly-pulse-summary'
import { formatCompactCurrency, formatMonth } from '@/lib/utils/format'
import { PERIODS } from '@/lib/constants/periods'

import styles from './MonthlyPulse.module.scss'

export default async function MonthlyPulse({ budgetMonth, period }) {
	const data = await getMonthlyPulse(budgetMonth, period)
	const summary = buildMonthlyPulseSummary(data)

	const getValueClass = (value) => {
		if (value > 0) return styles.positive
		if (value < 0) return styles.negative

		return ''
	}

	const periodLabel =
		period === PERIODS.LIFETIME
			? 'All-time'
			: period === PERIODS.YEARLY
				? budgetMonth.slice(0, 4) 
				: formatMonth(budgetMonth)

	return (
		<section
			className={styles.container}
			aria-label="Monthly financial summary">
			<article className={styles.metric}>
				<p>{periodLabel} income</p>
				<strong>{formatCompactCurrency(summary.income)}</strong>
			</article>

			<article className={styles.metric}>
				<p>Total outflow</p>
				<strong className={styles.negative}>
					{formatCompactCurrency(summary.outflow)}
				</strong>
			</article>
			<article className={styles.metric}>
				<p className={styles.label}>Remaining</p>
				<strong className={getValueClass(summary.remaining)}>
					{formatCompactCurrency(summary.remaining)}
				</strong>
			</article>
			<article className={styles.metric}>
				<p>Net worth</p>
				<strong className={getValueClass(summary.netWorth)}>
					{formatCompactCurrency(summary.netWorth)}
				</strong>
			</article>
		</section>
	)
}
