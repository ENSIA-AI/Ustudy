import React, {
  createContext,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "../../utils/cn";
import "../../styles/courses/select.css";

const SelectContext = createContext(null);

function useSelectContext() {
  const ctx = useContext(SelectContext);
  if (!ctx) {
    throw new Error("Select components must be used within <Select>.");
  }
  return ctx;
}

export function Select({
  children,
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  disabled = false,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
}) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);

  const isValueControlled = controlledValue !== undefined;
  const isOpenControlled = controlledOpen !== undefined;

  const value = isValueControlled ? controlledValue : uncontrolledValue;
  const open = isOpenControlled ? controlledOpen : uncontrolledOpen;

  const setValue = (next) => {
    const newValue = typeof next === "function" ? next(value) : next;
    if (!isValueControlled) setUncontrolledValue(newValue);
    if (onValueChange) onValueChange(newValue);
  };

  const setOpen = (next) => {
    const newOpen = typeof next === "function" ? next(open) : next;
    if (!isOpenControlled) setUncontrolledOpen(newOpen);
    if (onOpenChange) onOpenChange(newOpen);
  };

  const triggerId = useId();

  const contextValue = useMemo(
    () => ({ value, setValue, open, setOpen, disabled, triggerId }),
    [value, open, disabled, triggerId]
  );

  return (
    <SelectContext.Provider value={contextValue}>
      <div data-slot="select">{children}</div>
    </SelectContext.Provider>
  );
}

export function SelectTrigger({
  className = "",
  children,
  size = "default",
  ...props
}) {
  const { open, setOpen, disabled, triggerId, value } = useSelectContext();
  const classes = cn(
    "select__trigger",
    size === "sm" ? "select__trigger--sm" : "",
    disabled ? "select__trigger--disabled" : "",
    className
  );

  return (
    <button
      type="button"
      data-slot="select-trigger"
      className={classes}
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls={`${triggerId}-content`}
      disabled={disabled}
      onClick={() => setOpen((prev) => !prev)}
      {...props}
    >
      {children || <SelectValue />}
      <span aria-hidden="true" className="select__chevron">
        ▼
      </span>
    </button>
  );
}

export function SelectValue({
  placeholder = "Select...",
  className = "",
  children,
}) {
  const { value } = useSelectContext();
  return (
    <span data-slot="select-value" className={cn("select__value", className)}>
      {value || children || placeholder}
    </span>
  );
}

export function SelectContent({ className = "", children }) {
  const { open, triggerId } = useSelectContext();
  const ref = useRef(null);

  if (!open) return null;

  return (
    <div
      data-slot="select-content"
      className={cn("select__content", className)}
      id={`${triggerId}-content`}
      role="listbox"
      ref={ref}
    >
      {children}
    </div>
  );
}

export function SelectGroup({ className = "", children }) {
  return (
    <div data-slot="select-group" className={cn("select__group", className)}>
      {children}
    </div>
  );
}

export function SelectLabel({ className = "", children }) {
  return (
    <div data-slot="select-label" className={cn("select__label", className)}>
      {children}
    </div>
  );
}

export function SelectSeparator({ className = "" }) {
  return (
    <div
      data-slot="select-separator"
      className={cn("select__separator", className)}
      role="separator"
    />
  );
}

export function SelectItem({
  className = "",
  value,
  children,
  disabled = false,
  ...props
}) {
  const { value: selectedValue, setValue, setOpen } = useSelectContext();
  const isSelected = selectedValue === value;

  const handleSelect = () => {
    if (disabled) return;
    setValue(value);
    setOpen(false);
  };

  return (
    <div
      data-slot="select-item"
      className={cn(
        "select__item",
        disabled ? "select__item--disabled" : "",
        isSelected ? "select__item--selected" : "",
        className
      )}
      role="option"
      aria-selected={isSelected}
      tabIndex={disabled ? -1 : 0}
      onClick={handleSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleSelect();
        }
      }}
      {...props}
    >
      <span className="select__item-check" aria-hidden="true">
        {isSelected ? "✔" : ""}
      </span>
      <span>{children}</span>
    </div>
  );
}

export function SelectScrollUpButton({ className = "", ...props }) {
  return (
    <button
      type="button"
      data-slot="select-scroll-up"
      className={cn("select__scroll-button", className)}
      {...props}
    >
      ▲
    </button>
  );
}

export function SelectScrollDownButton({ className = "", ...props }) {
  return (
    <button
      type="button"
      data-slot="select-scroll-down"
      className={cn("select__scroll-button", className)}
      {...props}
    >
      ▼
    </button>
  );
}

export default Select;


