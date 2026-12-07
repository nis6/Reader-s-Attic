import styled, { keyframes } from "styled-components";

const shimmer = keyframes`
  from { background-position: -200% 0; }
  to { background-position: 200% 0; }
`;

/** Loading placeholder block. Props: $w, $h, $radius (radius token) */
const Skeleton = styled.div`
  width: ${({ $w = "100%" }) => $w};
  height: ${({ $h = "1rem" }) => $h};
  border-radius: ${({ theme, $radius = "sm" }) => theme.radius[$radius]};
  background: linear-gradient(
    90deg,
    rgba(245, 249, 233, 0.05) 25%,
    rgba(245, 249, 233, 0.12) 50%,
    rgba(245, 249, 233, 0.05) 75%
  );
  background-size: 200% 100%;
  animation: ${shimmer} 1.4s linear infinite;
`;

export default Skeleton;
