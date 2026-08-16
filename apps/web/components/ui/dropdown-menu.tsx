import * as React from "react"

const DropdownMenuContext = React.createContext<{
  open?: boolean
  onOpenChange?: (open: boolean) => void
}>({})

const DropdownMenu = ({
  open,
  onOpenChange,
  children,
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}) => (
  <DropdownMenuContext.Provider value={{ open, onOpenChange }}>
    <div className="relative inline-block">{children}</div>
  </DropdownMenuContext.Provider>
)

const DropdownMenuTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ children, ...props }, ref) => (
  <button ref={ref} {...props}>
    {children}
  </button>
))
DropdownMenuTrigger.displayName = "DropdownMenuTrigger"

const DropdownMenuContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    align?: "start" | "center" | "end"
    sideOffset?: number
  }
>(({ align = "start", className, ...props }, ref) => {
  const context = React.useContext(DropdownMenuContext)

  const alignClass =
    align === "end" ? "right-0" : align === "center" ? "left-1/2 -translate-x-1/2" : "left-0"

  if (!context.open) return null

  return (
    <div
      ref={ref}
      className={`absolute top-full mt-2 ${alignClass} w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50 ${className || ""}`}
      {...props}
    />
  )
})
DropdownMenuContent.displayName = "DropdownMenuContent"

const DropdownMenuItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { onSelect?: () => void; disabled?: boolean }
>(({ className, onSelect, disabled, ...props }, ref) => (
  <div
    ref={ref}
    className={`px-4 py-2 cursor-pointer ${disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-100"} ${className || ""}`}
    onClick={() => !disabled && onSelect?.()}
    {...props}
  />
))
DropdownMenuItem.displayName = "DropdownMenuItem"

const DropdownMenuSeparator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={`my-1 border-t border-gray-200 ${className || ""}`} {...props} />
))
DropdownMenuSeparator.displayName = "DropdownMenuSeparator"

export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator }
