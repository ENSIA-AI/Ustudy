import React from "react";
import { createPortal } from "react-dom";
import { createContext, useContext, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import "../../styles/courses/dialog.css";

const DialogContext = createContext(null);

function useDialogContext() {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error("Dialog components must be used within <Dialog>.");
  }
  return context;
}

export function Dialog({
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  title,
  onClose,
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = openProp !== undefined;
  const open = isControlled ? (openProp !== undefined ? openProp : true) : uncontrolledOpen;

  const setOpen = useCallback(
    (next) => {
      const value = typeof next === "function" ? next(open) : next;
      if (!isControlled) {
        setUncontrolledOpen(value);
      }
      if (onOpenChange) {
        onOpenChange(value);
      }
      if (onClose && !value) {
        onClose();
      }
    },
    [isControlled, onOpenChange, onClose, open]
  );

  const labelId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!open) return;
    
    // Prevent body scroll when modal is open
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    
    document.addEventListener("keydown", handleKeyDown);
    
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [open, setOpen]);

  const value = useMemo(
    () => ({
      open,
      setOpen,
      labelId,
      descriptionId,
    }),
    [open, setOpen, labelId, descriptionId]
  );

  // Simple wrapper for title/onClose pattern
  if (title !== undefined || onClose !== undefined) {
    const simpleOpen = openProp !== undefined ? openProp : true;
    
    // Prevent body scroll when modal is open
    useEffect(() => {
      if (!simpleOpen) return;
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }, [simpleOpen]);
    
    if (!simpleOpen) return null;
    
    const handleClose = () => {
      if (onClose) onClose();
    };
    
    return (
      <DialogPortal>
        <div 
          className="dialog__overlay" 
          onClick={handleClose}
          role="presentation"
          aria-hidden="true"
        >
          <div
            className="dialog__content"
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelId}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="dialog__header">
              <h2 id={labelId} className="dialog__title">{title || ""}</h2>
              <button
                type="button"
                className="dialog__close-button"
                onClick={handleClose}
                aria-label="Close dialog"
              >
                ×
              </button>
            </div>
            <div className="dialog__body">
              {children}
            </div>
          </div>
        </div>
      </DialogPortal>
    );
  }

  return <DialogContext.Provider value={value}>{children}</DialogContext.Provider>;
}

export function DialogPortal({ children }) {
  if (typeof document === "undefined") return null;
  return createPortal(children, document.body);
}

export function DialogTrigger({ asChild = false, children, ...props }) {
  const { setOpen } = useDialogContext();

  const handleClick = (event) => {
    if (props.onClick) {
      props.onClick(event);
    }
    setOpen(true);
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      onClick: handleClick,
    });
  }

  return (
    <button type="button" data-slot="dialog-trigger" onClick={handleClick} {...props}>
      {children}
    </button>
  );
}

export function DialogOverlay({ className = "", ...props }) {
  const { open } = useDialogContext();
  if (!open) return null;

  return (
    <div
      data-slot="dialog-overlay"
      className={`dialog__overlay ${className}`}
      {...props}
    />
  );
}

export function DialogContent({ className = "", children, ...props }) {
  const { open, labelId, descriptionId } = useDialogContext();
  const contentRef = useRef(null);

  useEffect(() => {
    if (open && contentRef.current) {
      contentRef.current.focus();
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      data-slot="dialog-content"
      className={`dialog__content ${className}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelId}
      aria-describedby={descriptionId}
      ref={contentRef}
      tabIndex={-1}
      {...props}
    >
      {children}
    </div>
  );
}

export function DialogClose({ asChild = false, className = "", children, ...props }) {
  const { setOpen } = useDialogContext();

  const handleClick = (event) => {
    if (props.onClick) {
      props.onClick(event);
    }
    setOpen(false);
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      onClick: handleClick,
    });
  }

  return (
    <button
      type="button"
      data-slot="dialog-close"
      className={`dialog__close-button ${className}`}
      onClick={handleClick}
      {...props}
    >
      {children}
    </button>
  );
}

export function DialogHeader({ className = "", ...props }) {
  return (
    <div
      data-slot="dialog-header"
      className={`dialog__header ${className}`}
      {...props}
    />
  );
}

export function DialogFooter({ className = "", ...props }) {
  return (
    <div
      data-slot="dialog-footer"
      className={`dialog__footer ${className}`}
      {...props}
    />
  );
}

export function DialogTitle({ className = "", ...props }) {
  const { labelId } = useDialogContext();
  return (
    <h2
      id={labelId}
      data-slot="dialog-title"
      className={`dialog__title ${className}`}
      {...props}
    />
  );
}

export function DialogDescription({ className = "", ...props }) {
  const { descriptionId } = useDialogContext();
  return (
    <p
      id={descriptionId}
      data-slot="dialog-description"
      className={`dialog__description ${className}`}
      {...props}
    />
  );
}

export default Dialog;
