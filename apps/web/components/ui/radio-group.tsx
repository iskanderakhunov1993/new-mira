import * as React from "react"

export interface RadioGroupProps
  extends React.InputHTMLAttributes<HTMLDivElement> {
  value?: string
  onValueChange?: (value: string) => void
}

const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ className, value, onValueChange, children, ...props }, ref) => (
    <div
      ref={ref}
      className={`grid gap-2 ${className || ''}`}
      role="radiogroup"
      {...props}
    >
      {React.Children.map(children, child =>
        React.isValidElement(child)
          ? React.cloneElement(child as any, { _groupValue: value, _onValueChange: onValueChange })
          : child
      )}
    </div>
  )
)
RadioGroup.displayName = "RadioGroup"

export interface RadioGroupItemProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const RadioGroupItem = React.forwardRef<HTMLInputElement, RadioGroupItemProps & { _groupValue?: string; _onValueChange?: (v: string) => void }>(
  ({ className, value, _groupValue, _onValueChange, ...props }, ref) => (
    <input
      ref={ref}
      type="radio"
      value={value}
      checked={_groupValue === value}
      onChange={() => _onValueChange?.(String(value))}
      className={`h-4 w-4 ${className || ''}`}
      {...props}
    />
  )
)
RadioGroupItem.displayName = "RadioGroupItem"

export { RadioGroup, RadioGroupItem }
