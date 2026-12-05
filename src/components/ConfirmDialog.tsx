import { Sheet } from './Sheet'
import { Button } from './Button'

export function ConfirmDialog(props: {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Sheet open={props.open} title={props.title} onClose={props.onCancel}>
      <p className="text-sm text-white/85">{props.message}</p>
      <div className="mt-5 flex flex-col gap-2">
        <Button variant="danger" onClick={props.onConfirm} disabled={props.busy}>
          {props.confirmLabel ?? 'Sí, borrar'}
        </Button>
        <Button variant="ghost" onClick={props.onCancel}>
          Cancelar
        </Button>
      </div>
    </Sheet>
  )
}
