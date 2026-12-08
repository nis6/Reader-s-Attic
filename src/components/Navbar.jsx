import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { Link, NavLink, useLocation } from "react-router-dom";
import { IoBookOutline, IoBookSharp } from "react-icons/io5";
import { IconButton } from "../design-system";
import { illustrations } from "../assets";
import AccountChip from "./AccountChip";

const Bar = styled.header`
  position: relative;
  z-index: ${({ theme }) => theme.zIndex.nav};
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: ${({ theme }) => `${theme.space[5]} ${theme.layout.gutter} 0`};
`;

const Logo = styled(Link)`
  display: block;
  width: clamp(5.5rem, 9vw, 7rem);
  border-radius: ${({ theme }) => theme.radius.sm};
`;

const Blob = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  width: ${({ $open }) => ($open ? "clamp(19rem, 34vw, 30rem)" : "clamp(9rem, 26vw, 24rem)")};
  aspect-ratio: 261 / 194;
  transition: width ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.ease};
  pointer-events: none;
  > img {
    width: 100%;
    height: 100%;
  }
`;

const MenuArea = styled.nav`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: ${({ theme }) => theme.space[2]};
`;

const MenuGrid = styled.ul`
  position: absolute;
  top: calc(100% + ${({ theme }) => theme.space[2]});
  right: 0;
  list-style: none;
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin-right: ${({ theme }) => theme.space[5]};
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

  li {
    padding: ${({ theme }) => `${theme.space[3]} ${theme.space[4]}`};
  }
  li:nth-child(1) {
    border-right: 1px solid ${({ theme }) => theme.color.accent.coral};
    text-align: right;
  }
  li:nth-child(2) {
    border-bottom: 1px solid ${({ theme }) => theme.color.accent.marigold};
  }
  li:nth-child(3) {
    border-top: 1px solid ${({ theme }) => theme.color.accent.pine};
    text-align: right;
    margin-top: -1px;
  }
  li:nth-child(4) {
    border-left: 1px solid ${({ theme }) => theme.color.textMuted};
    margin-left: -1px;
  }
`;

const MenuLink = styled(NavLink)`
  text-decoration: none;
  color: ${({ theme }) => theme.color.textSubtle};
  font-family: ${({ theme }) => theme.font.display};
  white-space: nowrap;
  transition: color ${({ theme }) => theme.motion.base};
  &:hover,
  &.active {
    color: ${({ theme }) => theme.color.text};
  }
`;

const links = [
  { to: "/shelf", label: "My shelf" },
  { to: "/clippings", label: "Clippings" },
  { to: "/ask", label: "Ask the attic" },
  { to: "/design-system", label: "Design system" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => !menuRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <Bar>
      <Logo to="/" aria-label="Reader's Attic home">
        <img src={illustrations.logo} alt="" />
      </Logo>
      <Blob $open={open} aria-hidden="true">
        <img src={illustrations.blob} alt="" />
      </Blob>
      <MenuArea ref={menuRef} aria-label="Main">
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <AccountChip />
          <IconButton
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="main-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <IoBookOutline /> : <IoBookSharp />}
          </IconButton>
        </div>
        {open && (
          <MenuGrid id="main-menu">
            {links.map((l) => (
              <li key={l.to}>
                <MenuLink to={l.to} end>
                  {l.label}
                </MenuLink>
              </li>
            ))}
          </MenuGrid>
        )}
      </MenuArea>
    </Bar>
  );
};

export default Navbar;
