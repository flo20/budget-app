'use client'

import { Check, Trash2 } from 'lucide-react'

import { formatTimestamp, formatMonth } from '@/lib/utils/format'
import { deleteBudgetNote, toggleBudgetNote } from '@/app/actions/budget-notes'
import { useFormAction } from '../hooks/useFormActions'

import { FormButton, FormError } from '@/components/Form'

import EditNotes from './EditNotes'

import styles from './Notes.module.scss'

export default function NotesContent({ notes, budgetMonth }) {
	if (notes.length === 0) {
		return (
			<div className={styles.emptyState}>
				<p>No notes for {formatMonth(budgetMonth)}.</p>

				<span>Add reminders or decisions about this month&apos;s budget.</span>
			</div>
		)
	}

	return (
		<ul className={styles.noteList}>
			{notes.map((note) => (
				<li
					key={note.id}
					className={note.is_resolved ? styles.resolved : ''}>
					<ToggleNoteButton note={note} />

					<div className={styles.noteContent}>
						<EditNotes note={note} />

						<time dateTime={note.created_at}>
							{formatTimestamp(note.created_at)}

							{note.is_resolved && note.resolved_at && (
								<>
									{' · resolved '}
									{formatTimestamp(note.resolved_at)}
								</>
							)}
						</time>
					</div>

					<DeleteNoteButton note={note} />
				</li>
			))}
		</ul>
	)
}

// Hooks can't be called inside .map(), so each per-row action is its own component.
function ToggleNoteButton({ note }) {
	const { formAction, isPending, error } = useFormAction(toggleBudgetNote)

	return (
		<form
			action={formAction}
			className={styles.toggleForm}>
			<input
				type="hidden"
				name="noteId"
				value={note.id}
			/>

			<input
				type="hidden"
				name="resolved"
				value={String(!note.is_resolved)}
			/>

			<button
				type="submit"
				className={styles.checkbox}
				disabled={isPending}
				aria-pressed={note.is_resolved}
				aria-label={
					note.is_resolved
						? `Mark ${note.content} unresolved`
						: `Mark ${note.content} resolved`
				}>
				{note.is_resolved && <Check aria-hidden="true" />}
			</button>

			<FormError error={error} />
		</form>
	)
}

function DeleteNoteButton({ note }) {
	const { formAction, isPending, error } = useFormAction(deleteBudgetNote)

	return (
		<form action={formAction}>
			<input
				type="hidden"
				name="noteId"
				value={note.id}
			/>

			<FormButton
				type="submit"
				variant="icon"
				className={styles.deleteButton}
				disabled={isPending}
				aria-label={`Delete ${note.content}`}>
				<Trash2 aria-hidden="true" />
			</FormButton>

			<FormError error={error} />
		</form>
	)
}
