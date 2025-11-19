import React, { createContext, useContext, useMemo, useState } from "react";
import { cn } from "../../utils/cn";
import "../../styles/courses/tabs.css";

const TabsContext = createContext(null);

function useTabsContext() {
  const ctx = useContext(TabsContext);
  if (!ctx) {
    throw new Error("Tabs components must be used within <Tabs>.");
  }
  return ctx;
}

export function Tabs({
  children,
  value: controlledValue,
  defaultValue,
  onValueChange,
}) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolledValue;

  const setValue = (next) => {
    const newValue = typeof next === "function" ? next(value) : next;
    if (!isControlled) setUncontrolledValue(newValue);
    if (onValueChange) onValueChange?.(newValue);
  };

  const contextValue = useMemo(() => ({ value, setValue }), [value]);

  return (
    <TabsContext.Provider value={contextValue}>
      <div data-slot="tabs">{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ className = "", children }) {
  return (
    <div
      role="tablist"
      data-slot="tabs-list"
      className={cn("tabs__list", className)}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  className = "",
  disabled = false,
  children,
  ...props
}) {
  const { value: activeValue, setValue } = useTabsContext();
  const isActive = activeValue === value;

  return (
    <button
      type="button"
      role="tab"
      data-slot="tabs-trigger"
      className={cn(
        "tabs__trigger",
        isActive ? "tabs__trigger--active" : "",
        disabled ? "tabs__trigger--disabled" : "",
        className
      )}
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      disabled={disabled}
      onClick={() => setValue(value)}
      {...props}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, className = "", children, ...props }) {
  const { value: activeValue } = useTabsContext();
  const isActive = activeValue === value;

  if (!isActive) return null;

  return (
    <div
      role="tabpanel"
      data-slot="tabs-content"
      className={cn("tabs__content", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export default Tabs;

