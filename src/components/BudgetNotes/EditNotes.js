'use client'

import { useState } from 'react'
import { editBudgetNote } from '@/app/actions/budget-notes'
import { useFormAction } from '../hooks/useFormActions'

import { FormInput, FormButton } from '@/components/Form'

import { Check, X } from 'lucide-react'

import styles from './Notes.module.scss'

export default function EditNotes({ note }) {
	const [isEditing, setIsEditing] = useState(false)

	if (isEditing) {
		return (
			<EditNoteForm
				note={note}
				onDone={() => setIsEditing(false)}
			/>
		)
	}

	// Shows the server value; revalidatePath refreshes `note` after a save.
	return (
		<button
			type="button"
			className={styles.noteButton}
			onClick={() => setIsEditing(true)}
			aria-label={`Edit note: ${note.content}`}>
			{note.content}
		</button>
	)
}

// Mounted only while editing, so every edit starts with a clean action state.
function EditNoteForm({ note, onDone }) {
	const [draft, setDraft] = useState(note.content)

	const { formAction, isPending, error } = useFormAction(
		editBudgetNote,
		onDone,
	)

	function handleKeyDown(event) {
		if (event.key === 'Escape' && !isPending) {
			onDone()
		}
	}

	return (
		<form
			action={formAction}
			className={styles.editForm}>
			<input
				type="hidden"
				name="noteId"
				value={note.id}
			/>

			<label
				htmlFor={`note-${note.id}`}
				className={styles.srOnly}>
				Edit
			</label>

			<FormInput
				id={`note-${note.id}`}
				name="content"
				type="text"
				value={draft}
				onChange={(event) => setDraft(event.target.value)}
				onKeyDown={handleKeyDown}
				maxLength={280}
				required
				disabled={isPending}
				autoFocus
				className={styles.editInput}
			/>

			<FormButton
				type="submit"
				disabled={isPending}
				variant="icon"
				aria-label="Save note"
				className={styles.editActionButton}>
				<Check />
			</FormButton>

			<FormButton
				type="button"
				variant="icon"
				onClick={onDone}
				disabled={isPending}
				aria-label="Cancel editing"
				className={styles.editActionButton}>
				<X />
			</FormButton>

			{error && (
				<p
					className={styles.error}
					role="alert">
					{error}
				</p>
			)}
		</form>
	)
}
