export const PERIODS = {
    MONTHLY: 'Monthly',
    YEARLY: 'Yearly',
    LIFETIME: 'Lifetime',
}

export const DEFAULT_PERIOD = PERIODS.MONTHLY

export const periodButtons = [
    { label: 'Month', value: PERIODS.MONTHLY },
    { label: 'Year', value: PERIODS.YEARLY },
    { label: 'All', value: PERIODS.LIFETIME },
]

// `?period=` value in the URL
export function toPeriodParam(period) {
    return period.toLowerCase()
}

// Turns a `?period=` search param into a PERIODS value, falling back to monthly.
export function normalizePeriod(value) {
    const param = typeof value === 'string' ? value.toLowerCase() : ''

    return (
        Object.values(PERIODS).find((period) => toPeriodParam(period) === param) ??
        DEFAULT_PERIOD
    )
}

// Returns the date range for a period. `end` is exclusive; null means "no limit".
export function getPeriodRange(period, budgetMonth) {
    const [year, month] = budgetMonth.split('-').map(Number)

    if (period === PERIODS.YEARLY) {
        return { start: `${year}-01-01`, end: `${year + 1}-01-01` }
    }

    if (period === PERIODS.LIFETIME) {
        return { start: null, end: null }
    }

    // Monthly: JS months are zero-based, so `month` here is already "next month"
    const nextMonth = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10)
    return { start: budgetMonth, end: nextMonth }
}