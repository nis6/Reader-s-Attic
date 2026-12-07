import React from "react";
import styled from "styled-components";
import { accentCycle } from "../theme";

const Letter = styled.span`
  color: ${({ $color }) => $color};
`;

/**
 * The brand's signature multicolour letters (A-T-T-I-C, Fav-o-u-r-ites).
 * `accent` is [start, end): the letters in that range cycle through the accent colours.
 */
const AccentWord = ({ children, accent = [0, 0] }) => {
  const [start, end] = accent;
  return (
    <span aria-label={children}>
      {[...children].map((ch, i) => (
        <Letter
          key={i}
          aria-hidden="true"
          $color={i >= start && i < end ? accentCycle[(i - start) % accentCycle.length] : undefined}
        >
          {ch}
        </Letter>
      ))}
    </span>
  );
};

export default AccentWord;
