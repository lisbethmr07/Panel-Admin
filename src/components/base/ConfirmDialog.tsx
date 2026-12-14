import Button from "@/components/base/Button";
import Modal from "@/components/base/Modal";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Eliminar",
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      subtitle="Confirmación requerida"
      footer={
        <>
          <Button variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button icon="ri-delete-bin-line" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-[13px] leading-relaxed text-foreground-700">{message}</p>
      <p className="mt-2 text-[11px] leading-relaxed text-foreground-500">
        Solo se modifican los datos de demostración guardados en este navegador. Puedes restaurarlos desde el aviso
        de demostración.
      </p>
    </Modal>
  );
}