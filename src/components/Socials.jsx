import React from "react";
import styled from "styled-components";
import { socialIcons } from "../assets";

const List = styled.ul`
  list-style: none;
  display: flex;
  gap: ${({ theme }) => theme.space[3]};
  a {
    display: block;
    border-radius: ${({ theme }) => theme.radius.sm};
    transition:
      opacity ${({ theme }) => theme.motion.base},
      transform ${({ theme }) => theme.motion.base};
  }
  a:hover {
    opacity: 0.75;
    transform: translateY(-2px);
  }
  img {
    width: 1.9rem;
    height: 1.9rem;
  }
`;

const links = [
  { href: "https://www.linkedin.com/in/nis6/", label: "LinkedIn", icon: socialIcons.linkedin },
  { href: "https://twitter.com/Nishachauhanr", label: "Twitter", icon: socialIcons.twitter },
  { href: "https://github.com/nis6", label: "GitHub", icon: socialIcons.github },
];

const Socials = () => (
  <List>
    {links.map((l) => (
      <li key={l.label}>
        <a href={l.href} target="_blank" rel="noreferrer" aria-label={`Nisha on ${l.label}`}>
          <img src={l.icon} alt="" />
        </a>
      </li>
    ))}
  </List>
);

export default Socials;
