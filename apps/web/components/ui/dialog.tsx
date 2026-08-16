import * as React from "react"
import { X } from "lucide-react"

export interface DialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

const Dialog: React.FC<DialogProps> = ({ open, onOpenChange, children }) => {
  const [isOpen, setIsOpen] = React.useState(open ?? false)

  React.useEffect(() => {
    if (open !== undefined) setIsOpen(open)
  }, [open])

  return (
    <DialogContext.Provider value={{ isOpen, setIsOpen: (v) => { setIsOpen(v); onOpenChange?.(v) } }}>
      {children}
    </DialogContext.Provider>
  )
}

const DialogContext = React.createContext<{ isOpen: boolean; setIsOpen: (v: boolean) => void }>({ isOpen: false, setIsOpen: () => {} })

const DialogTrigger = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ onClick, ...props }, ref) => {
    const { setIsOpen } = React.useContext(DialogContext)
    return (
      <button
        ref={ref}
        onClick={(e) => { setIsOpen(true); onClick?.(e) }}
        {...props}
      />
    )
  }
)
DialogTrigger.displayName = "DialogTrigger"

const DialogContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { isOpen, setIsOpen } = React.useContext(DialogContext)
    if (!isOpen) return null
    return (
      <>
        <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setIsOpen(false)} />
        <div
          ref={ref}
          className={`fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] border bg-white rounded-lg shadow-lg p-6 ${className || ''}`}
          {...props}
        />
      </>
    )
  }
)
DialogContent.displayName = "DialogContent"

const DialogHeader: React.FC<{ className?: string; children?: React.ReactNode }> = ({ className, children }) => (
  <div className={`flex flex-col space-y-1.5 ${className || ''}`}>{children}</div>
)

const DialogFooter: React.FC<{ className?: string; children?: React.ReactNode }> = ({ className, children }) => (
  <div className={`flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 ${className || ''}`}>{children}</div>
)

const DialogTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h2 ref={ref} className={`text-lg font-semibold ${className || ''}`} {...props} />
  )
)
DialogTitle.displayName = "DialogTitle"

const DialogDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={`text-sm text-gray-600 ${className || ''}`} {...props} />
  )
)
DialogDescription.displayName = "DialogDescription"

export { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription }
