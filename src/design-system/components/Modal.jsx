import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import styled, { css, keyframes } from "styled-components";
import { IoClose } from "react-icons/io5";
import IconButton from "./IconButton";

const fade = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const rise = keyframes`from { opacity: 0; transform: translateY(12px) scale(0.98); } to { opacity: 1; transform: none; }`;
const slide = keyframes`from { transform: translateX(100%); } to { transform: none; }`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.modal};
  display: grid;
  place-items: ${({ $variant }) => ($variant === "drawer" ? "stretch end" : "center")};
  padding: ${({ theme, $variant }) => ($variant === "drawer" ? 0 : theme.space[4])};
  background: ${({ theme }) => theme.color.overlay};
  backdrop-filter: blur(4px);
  animation: ${fade} ${({ theme }) => theme.motion.base} ${({ theme }) => theme.motion.ease};
`;

const dialogVariants = {
  center: css`
    width: min(60rem, 100%);
    max-height: calc(100vh - 2rem);
    border-radius: ${({ theme }) => theme.radius.lg};
    animation: ${rise} ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.ease};
  `,
  drawer: css`
    width: min(30rem, 100vw);
    height: 100%;
    border-radius: ${({ theme }) => `${theme.radius.lg} 0 0 ${theme.radius.lg}`};
    border-right: none;
    animation: ${slide} ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.ease};
  `,
};

const Dialog = styled.div`
  position: relative;
  overflow: auto;
  overscroll-behavior: contain;
  background: ${({ theme }) => theme.color.surfaceRaised};
  border: 1px solid ${({ theme }) => theme.color.border};
  padding: ${({ theme }) => theme.space[6]};
  &:focus {
    box-shadow: none;
  }
  ${({ $variant }) => dialogVariants[$variant]}
`;

const Close = styled(IconButton)`
  position: absolute;
  top: ${({ theme }) => theme.space[3]};
  right: ${({ theme }) => theme.space[3]};
`;

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])';

/**
 * Accessible dialog. Closes on Escape and overlay click, traps Tab focus inside,
 * returns focus to the trigger, and locks page scroll.
 * variant: "center" (default) | "drawer" (slides in from the right).
 */
const Modal = ({ open, onClose, labelledBy, children, variant = "center", closeLabel = "Close" }) => {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const onKey = (e) => {
      if (e.key === "Escape") onCloseRef.current();
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = [...dialogRef.current.querySelectorAll(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <Overlay $variant={variant} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <Dialog
        ref={dialogRef}
        $variant={variant}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
      >
        <Close aria-label={closeLabel} onClick={onClose}>
          <IoClose />
        </Close>
        {children}
      </Dialog>
    </Overlay>,
    document.getElementById("modal-root"),
  );
};

export default Modal;
