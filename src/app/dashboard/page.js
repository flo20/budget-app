import MonthlyPulse from '@/components/MonthlyPulse/MonthlyPulse'
import LedgerStream from '@/components/LedgerStream/LedgerStream'
import NavBar from '@/components/NavBar/NavBar'
import PinnedPayment from '@/components/PinnedPayments/PinnedPayment'
import QuickEntryButton from '@/components/NewEntry/QuickEntryButton'
import BudgetAllocation from '@/components/BudgetAllocation/BudgetAllocation'
import AssetAllocation from '@/components/AssetsAllocation/AssetAllocation'
import SubNav from '@/components/NavBar/SubNav'
import Notes from '@/components/BudgetNotes/Notes'
import SavingsGoals from '@/components/SavingsGoals/SavingsGoals'
import Liabilities from '@/components/Liabilities/Liabilities'
import OutLook from '@/components/Chart/Outlook'

import { redirect } from 'next/navigation'
import { requireUser } from '@/lib/auth/require-user'
import { normalizeMonth, toBudgetMonth } from '@/lib/utils/month'
import { normalizePeriod } from '@/lib/constants/periods'
import { getCategories } from '@/lib/queries/categories'

import '@/app/globals.css'

export default async function DashBoard({ searchParams }) {
	const { user } = await requireUser()

	const params = await searchParams
	const budgetMonth = toBudgetMonth(normalizeMonth(params?.month))
	const period = normalizePeriod(params?.period)

    const categories = await getCategories()

	if (!user) {
		redirect('/signup')
	}

	return (
		<main id="#dashboard">
			<NavBar
				user={user}
				categories={categories}
			/>
			<section className="pageContainer dashboardPage">
				<SubNav
					budgetMonth={budgetMonth}
					period={period}
				/>
				<MonthlyPulse
					budgetMonth={budgetMonth}
					period={period}
				/>
				<div className="contentWrapper">
					<div className="leftCol">
						<OutLook budgetMonth={budgetMonth} />
						<BudgetAllocation budgetMonth={budgetMonth} />
						<SavingsGoals />
						<AssetAllocation />
						<LedgerStream budgetMonth={budgetMonth} />
					</div>
					<div className="aside">
						<PinnedPayment />
						<Liabilities />
						<Notes budgetMonth={budgetMonth} />
					</div>
				</div>
			</section>
			<QuickEntryButton categories={categories} />
		</main>
	)
}
