import type { ComponentProps } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import RigaGiocatore from './RigaGiocatore'

type Props = Omit<ComponentProps<typeof RigaGiocatore>, 'ordinamento'>

function RigaGiocatoreOrdinabile(props: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: props.giocatore.id,
  })

  const maniglia = (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      aria-label={`Sposta ${props.giocatore.nome}`}
      className="cursor-grab touch-none rounded px-1 text-lg leading-none text-slate-400 hover:bg-slate-100 hover:text-slate-700 active:cursor-grabbing dark:text-slate-500 dark:hover:bg-slate-700 dark:hover:text-slate-200"
    >
      ⠿
    </button>
  )

  return (
    <RigaGiocatore
      {...props}
      ordinamento={{
        ref: setNodeRef,
        stile: { transform: CSS.Translate.toString(transform), transition },
        trascinato: isDragging,
        maniglia,
      }}
    />
  )
}

export default RigaGiocatoreOrdinabile
