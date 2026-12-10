import React, { useEffect, useId, useRef, useState } from "react";
import styled, { css, keyframes } from "styled-components";
import { Link } from "react-router-dom";
import { Button } from "../../design-system";
import { palette } from "../../design-system/tokens";
import PushPin from "../PushPin";
import { OwlIcon } from "../icons/LineIcons";

/**
 * A pinned index card hanging on the attic wall (it replaces one of the picture frames).
 * Hover or focus tilts it; a click flips it and opens a sample owl answer beside it.
 * The answer is hard-coded and labelled as an example.
 */

export const SAMPLE_ANSWER = {
  message: "You saved this in October: ‘The Case for Slow Reading’, pinned on the yellow card.",
  reason: "You asked about “that article on reading slowly”. It’s the only clipping with ‘slow’ in its title.",
};

const indexCard = css`
  background:
    repeating-linear-gradient(
      to bottom,
      transparent 0,
      transparent 7px,
      rgba(11, 122, 117, 0.3) 7px,
      rgba(11, 122, 117, 0.3) 8px
    ),
    ${({ theme }) => theme.color.accent.beige};
  border-top: 3px solid ${({ theme }) => theme.color.accent.coral};
`;

const Spot = styled.div`
  position: absolute;
  transform: translate(-50%, -50%);
  perspective: 600px;
`;

const Card = styled.button`
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 46 / 54;
  padding: 0;
  border-radius: 2px;
  transform-style: preserve-3d;
  transform-origin: 50% 0;
  transition: transform ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.spring};
  cursor: pointer;
  &:hover,
  &:focus-visible {
    transform: rotate(-8deg);
  }
  &[aria-expanded="true"] {
    transform: rotateY(180deg);
  }
  &:focus-visible {
    box-shadow: ${({ theme }) => theme.shadow.focus};
  }
`;

const Face = styled.span`
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  border-radius: 2px;
  box-shadow: 2px 2px 0 rgba(0, 0, 0, 0.25);
`;

const Front = styled(Face)`
  ${indexCard}
`;

const Back = styled(Face)`
  display: grid;
  place-items: center;
  transform: rotateY(180deg);
  background: ${({ theme }) => theme.color.accent.marigold};
  color: ${({ theme }) => theme.color.textOnLight};
`;

const Pin = styled(PushPin)`
  position: absolute;
  left: 50%;
  top: 0;
  width: 45%;
  height: auto;
  transform: translate(-50%, -55%);
  pointer-events: none;
`;

const flipIn = keyframes`
  from { opacity: 0; transform: rotateY(-80deg); }
  to { opacity: 1; transform: none; }
`;

const Panel = styled.div`
  position: absolute;
  z-index: ${({ theme }) => theme.zIndex.menu};
  width: min(19rem, calc(100vw - 2rem));
  padding: ${({ theme }) => `${theme.space[4]} ${theme.space[4]} ${theme.space[4]}`};
  color: ${({ theme }) => theme.color.textOnLight};
  border-radius: 3px;
  box-shadow: ${({ theme }) => theme.shadow.card};
  transform-origin: 0 50%;
  animation: ${flipIn} ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.ease};
  ${indexCard}
  background-size: 100% 1.5rem;
  line-height: 1.5rem;

  ${({ $placement }) =>
    $placement === "side"
      ? css`
          left: calc(100% + 1rem);
          top: 50%;
          translate: 0 -50%;
        `
      : css`
          left: 50%;
          top: calc(100% + 1.25rem);
          translate: -50% 0;
          transform-origin: 50% 0;
        `}
`;

const Label = styled.p`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[2]};
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme }) => theme.fontSize.xs};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.color.textOnLight};
  svg {
    color: ${({ theme }) => theme.color.accent.coral};
  }
`;

const Message = styled.p`
  margin-top: ${({ theme }) => theme.space[2]};
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme }) => theme.fontSize.md};
`;

const Reason = styled.p`
  margin-top: ${({ theme }) => theme.space[2]};
  font-size: ${({ theme }) => theme.fontSize.sm};
  font-style: italic;
`;

const Actions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: ${({ theme }) => theme.space[3]};
`;

const Close = styled.button`
  min-height: 2.75rem;
  padding-inline: ${({ theme }) => theme.space[2]};
  font-size: ${({ theme }) => theme.fontSize.sm};
  text-decoration: underline;
  text-underline-offset: 3px;
  color: ${({ theme }) => theme.color.textOnLight};
`;

const PinnedIndexCard = ({ style, placement = "side" }) => {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapRef = useRef(null);
  const cardRef = useRef(null);
  const askRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    askRef.current?.focus();
    const close = (returnFocus) => {
      setOpen(false);
      if (returnFocus) cardRef.current?.focus();
    };
    const onKey = (e) => e.key === "Escape" && close(true);
    const onDown = (e) => !wrapRef.current?.contains(e.target) && close(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  return (
    <Spot ref={wrapRef} style={style}>
      <Card
        ref={cardRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Pinned index card: peek at an example owl answer"
        onClick={() => setOpen((o) => !o)}
      >
        <Front />
        <Back>
          <OwlIcon size="60%" />
        </Back>
        <Pin color={palette.coral} tilt={0} />
      </Card>
      {open && (
        <Panel id={panelId} role="group" aria-label="Example owl answer" $placement={placement}>
          <Label>
            <OwlIcon /> Example answer
          </Label>
          <Message>{SAMPLE_ANSWER.message}</Message>
          <Reason>{SAMPLE_ANSWER.reason}</Reason>
          <Actions>
            <Button ref={askRef} as={Link} to="/owl" $variant="primary">
              Ask the owl
            </Button>
            <Close type="button" onClick={() => setOpen(false)}>
              Close
            </Close>
          </Actions>
        </Panel>
      )}
    </Spot>
  );
};

export default PinnedIndexCard;
