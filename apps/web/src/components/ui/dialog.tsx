import { createContext, useContext, type ReactNode } from 'react'

type DialogContextType = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const DialogContext = createContext<DialogContextType>({ open: false, onOpenChange: () => {} })

function useDialog() {
  return useContext(DialogContext)
}

export function Dialog({
  open,
  onOpenChange,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}) {
  return (
    <DialogContext.Provider value={{ open, onOpenChange }}>
      {children}
      {open && (
        <div
          role="dialog"
          aria-label="Add employee"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0.5)',
            }}
            onClick={() => onOpenChange(false)}
          />
          <div
            style={{
              position: 'relative',
              background: 'white',
              borderRadius: 8,
              padding: 24,
              minWidth: 400,
              maxWidth: 500,
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            }}
          >
            {children}
          </div>
        </div>
      )}
    </DialogContext.Provider>
  )
}

export function DialogTrigger({ children }: { children: ReactNode }) {
  const { onOpenChange } = useDialog()
  return <button type="button" onClick={() => onOpenChange(true)}>{children}</button>
}

export function DialogHeader({ children }: { children: ReactNode }) {
  return <div style={{ marginBottom: 16 }}>{children}</div>
}

export function DialogTitle({ children }: { children: ReactNode }) {
  return <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>{children}</h2>
}

export function DialogDescription({ children }: { children: ReactNode }) {
  return <p style={{ fontSize: 14, color: '#666', marginTop: 4 }}>{children}</p>
}

export function DialogFooter({ children }: { children: ReactNode }) {
  return <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>{children}</div>
}
