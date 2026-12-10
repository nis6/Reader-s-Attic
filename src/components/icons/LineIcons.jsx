import React from "react";

/**
 * Simple line icons drawn on a 24px grid, 1.5px stroke, using currentColor.
 * Decorative by default (aria-hidden): the button or link next to them carries the label.
 */
const Icon = ({ children, size = "1.25em", ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    {...props}
  >
    {children}
  </svg>
);

/** A shelf with three books, one leaning. */
export const ShelfIcon = (props) => (
  <Icon {...props}>
    <path d="M3 20h18" />
    <path d="M5 20V7h3v13" />
    <path d="M8 20V5h3v15" />
    <path d="M13.2 8.6l2.9-.8 3.3 11.6-2.9.8z" />
  </Icon>
);

/** A round owl: ear tufts, two big eyes, a small beak. */
export const OwlIcon = (props) => (
  <Icon {...props}>
    <path d="M5 5l2.5 2M19 5l-2.5 2" />
    <path d="M5 5v8a7 7 0 0 0 14 0V5" />
    <circle cx="9" cy="10.5" r="2" />
    <circle cx="15" cy="10.5" r="2" />
    <path d="M11 13.5l1 1.5 1-1.5" />
    <path d="M9 21l1-1.5M15 21l-1-1.5" />
  </Icon>
);

/** A simple camera. */
export const CameraIcon = (props) => (
  <Icon {...props}>
    <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.8l1.5-2h6.4l1.5 2h2.8A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />
    <circle cx="12" cy="13" r="3.5" />
  </Icon>
);
