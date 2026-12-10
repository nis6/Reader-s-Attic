import React, { useEffect, useRef, useState } from "react";
import styled, { css } from "styled-components";
import { Link, NavLink, useLocation } from "react-router-dom";
import { IoBookOutline, IoBookSharp } from "react-icons/io5";
import { IconButton, media } from "../design-system";
import { illustrations } from "../assets";
import MenuBlob from "./MenuBlob";

const Bar = styled.header`
  position: relative;
  z-index: ${({ theme }) => theme.zIndex.nav};
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: ${({ theme }) => `${theme.space[5]} ${theme.layout.gutter} 0`};
`;

const Logo = styled(Link)`
  position: relative;
  z-index: 1;
  display: block;
  width: clamp(4rem, 6vw, 5rem);
  border-radius: ${({ theme }) => theme.radius.sm};
`;

/** The blob is the menu panel's background: it only appears while the menu is open. */
const Blob = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  /* Phones: wide enough that the blob sits behind every label. */
  width: min(118vw, 30rem);
  ${media.md} {
    width: clamp(19rem, 34vw, 30rem);
  }
  aspect-ratio: 261 / 194;
  pointer-events: none;
  transform-origin: top right;
  animation: blobIn ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.ease};
  @keyframes blobIn {
    from {
      opacity: 0;
      transform: scale(0.6);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
`;

const MenuArea = styled.nav`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: ${({ theme }) => theme.space[2]};
`;

const Tooltip = styled.span`
  position: absolute;
  top: 50%;
  right: calc(100% + ${({ theme }) => theme.space[2]});
  transform: translateY(-50%);
  padding: ${({ theme }) => `${theme.space[1]} ${theme.space[2]}`};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.color.text};
  color: ${({ theme }) => theme.color.textOnLight};
  font-size: ${({ theme }) => theme.fontSize.xs};
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity ${({ theme }) => theme.motion.base};
`;

const Toggle = styled.div`
  position: relative;
  &:hover ${Tooltip}, &:focus-within ${Tooltip} {
    opacity: 1;
  }
`;

/** Each quadrant's divider is quiet at rest and takes its accent colour when its label is hovered or focused. */
const divider = (side, accent) => css`
  border-${side}: 1px solid ${({ theme }) => theme.color.border};
  &:hover,
  &:focus-within {
    border-${side}-color: ${({ theme }) => theme.color.accent[accent]};
  }
`;

const MenuPanel = styled.div`
  position: absolute;
  top: calc(100% + ${({ theme }) => theme.space[2]});
  right: 0;
  margin-right: ${({ theme }) => theme.space[5]};
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: ${({ theme }) => theme.space[3]};
  animation: fadeIn ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.ease};
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
`;

const MenuGrid = styled.ul`
  list-style: none;
  display: grid;
  grid-template-columns: 1fr 1fr;

  li {
    padding: ${({ theme }) => `${theme.space[3]} ${theme.space[4]}`};
    transition: border-color ${({ theme }) => theme.motion.base};
  }
  li:nth-child(1) {
    ${divider("right", "coral")}
    text-align: right;
  }
  li:nth-child(2) {
    ${divider("bottom", "marigold")}
  }
  li:nth-child(3) {
    ${divider("top", "pine")}
    text-align: right;
    margin-top: -1px;
  }
  li:nth-child(4) {
    border-left: 1px solid ${({ theme }) => theme.color.border};
    margin-left: -1px;
  }
`;

const MenuLink = styled(NavLink)`
  display: inline-block;
  min-height: 2.75rem;
  line-height: 2.75rem;
  padding-inline: ${({ theme }) => theme.space[1]};
  text-decoration: none;
  color: ${({ theme }) => theme.color.textSoft};
  font-family: ${({ theme }) => theme.font.display};
  white-space: nowrap;
  transition: color ${({ theme }) => theme.motion.base};
  &:hover,
  &:focus-visible,
  &.active {
    color: ${({ theme }) => theme.color.text};
  }
`;

const QuietLink = styled(NavLink)`
  font-size: ${({ theme }) => theme.fontSize.xs};
  letter-spacing: 0.04em;
  color: ${({ theme }) => theme.color.textSubtle};
  padding: ${({ theme }) => theme.space[2]};
  min-height: 2.75rem;
  display: inline-flex;
  align-items: center;
  &:hover,
  &:focus-visible,
  &.active {
    color: ${({ theme }) => theme.color.text};
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

const links = [
  { to: "/attic", label: "My attic" },
  { to: "/clippings", label: "Clippings" },
  { to: "/owl", label: "Ask the owl" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const toggleRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  // Opening moves focus to the first link, so keyboard users land inside the menu.
  useEffect(() => {
    if (open) menuRef.current?.querySelector("#main-menu a")?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const close = (returnFocus) => {
      setOpen(false);
      if (returnFocus) toggleRef.current?.focus();
    };
    const onClick = (e) => !menuRef.current?.contains(e.target) && close(false);
    const onKey = (e) => {
      if (e.key === "Escape") close(true);
      // Arrow keys move between the menu links; Tab still works as usual.
      if (["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft"].includes(e.key)) {
        const items = [...menuRef.current.querySelectorAll("#main-menu a")];
        const i = items.indexOf(document.activeElement);
        if (i === -1) return;
        e.preventDefault();
        const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
        items[(i + step + items.length) % items.length].focus();
      }
    };
    // Tabbing out of the menu closes it.
    const onFocus = (e) => !menuRef.current?.contains(e.target) && close(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocus);
    };
  }, [open]);

  return (
    <Bar>
      <Logo to="/" aria-label="Reader's Attic home">
        <img src={illustrations.logo} alt="" />
      </Logo>
      {open && (
        <Blob aria-hidden="true">
          <MenuBlob />
        </Blob>
      )}
      <MenuArea ref={menuRef} aria-label="Main">
        <Toggle>
          <IconButton
            ref={toggleRef}
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="main-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <IoBookOutline /> : <IoBookSharp />}
          </IconButton>
          <Tooltip aria-hidden="true">Menu</Tooltip>
        </Toggle>
        {open && (
          <MenuPanel id="main-menu">
            <MenuGrid>
              {links.map((l) => (
                <li key={l.to}>
                  <MenuLink to={l.to} end>
                    {l.label}
                  </MenuLink>
                </li>
              ))}
              <li aria-hidden="true" />
            </MenuGrid>
            <QuietLink to="/design-system" end>
              Behind the attic
            </QuietLink>
          </MenuPanel>
        )}
      </MenuArea>
    </Bar>
  );
};

export default Navbar;
