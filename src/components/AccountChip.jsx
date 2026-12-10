import React from "react";
import styled from "styled-components";
import { useAuth } from "../context/AuthContext";

const Chip = styled.button`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[2]};
  padding: ${({ theme }) => `${theme.space[1]} ${theme.space[3]} ${theme.space[1]} ${theme.space[1]}`};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.pill};
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme }) => theme.fontSize.sm};
  color: ${({ theme }) => theme.color.textSubtle};
  background: ${({ theme }) => theme.color.bg};
  transition:
    color ${({ theme }) => theme.motion.base},
    border-color ${({ theme }) => theme.motion.base};
  &:hover {
    color: ${({ theme }) => theme.color.text};
    border-color: ${({ theme }) => theme.color.textMuted};
  }
  img,
  span[aria-hidden] {
    width: 1.75rem;
    height: 1.75rem;
    border-radius: 50%;
  }
  span[aria-hidden] {
    display: grid;
    place-items: center;
    background: ${({ theme }) => theme.color.accent.pine};
    color: ${({ theme }) => theme.color.text};
  }
`;

/** Sign in with Google to sync the attic across devices and the Chrome extension. Hidden in local-only mode. */
const AccountChip = () => {
  const { status, user, signIn, signOut } = useAuth();
  if (status === "local" || status === "loading") return null;
  if (status === "signed-out") {
    return (
      <Chip onClick={signIn} style={{ paddingLeft: "0.75rem" }}>
        Sign in to sync
      </Chip>
    );
  }
  const first = user.displayName?.split(" ")[0] ?? "You";
  return (
    <Chip
      onClick={signOut}
      title={`Signed in as ${user.email}. Click to sign out.`}
      aria-label={`Signed in as ${first}. Sign out`}
    >
      {user.photoURL ? (
        <img src={user.photoURL} alt="" referrerPolicy="no-referrer" />
      ) : (
        <span aria-hidden="true">{first[0]}</span>
      )}
      {first}
    </Chip>
  );
};

export default AccountChip;
