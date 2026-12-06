import { useEffect, useRef } from 'react'
import type { MouseEvent, ReactNode } from 'react'

interface Props {
  aperta: boolean
  titolo: string
  onChiudi: () => void
  children: ReactNode
}

function Modale({ aperta, titolo, onChiudi, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (aperta && !dialog.open) {
      dialog.showModal()
      dialog.querySelector<HTMLElement>('input, select, textarea')?.focus()
    } else if (!aperta && dialog.open) {
      dialog.close()
    }
  }, [aperta])

  function clicSfondo(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget) onChiudi()
  }

  return (
    <dialog
      ref={ref}
      onClose={onChiudi}
      onClick={clicSfondo}
      className="m-auto w-full max-w-md rounded-lg border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-black/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
    >
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{titolo}</h2>
          <button
            type="button"
            aria-label="Chiudi"
            onClick={onChiudi}
            className="rounded px-2 text-2xl leading-none text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-100"
          >
            ×
          </button>
        </div>
        {aperta && children}
      </div>
    </dialog>
  )
}

export default Modale
