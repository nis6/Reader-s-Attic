import React from "react";
import styled from "styled-components";
import { BsSearch } from "react-icons/bs";

const Form = styled.form`
  display: flex;
  align-items: center;
  width: 100%;
  background: ${({ theme }) => theme.color.text};
  border-radius: ${({ theme }) => theme.radius.pill};
  padding: ${({ theme }) => `${theme.space[1]} ${theme.space[2]} ${theme.space[1]} ${theme.space[5]}`};
  border: 2px solid transparent;
  transition: border-color ${({ theme }) => theme.motion.base};
  &:focus-within {
    border-color: ${({ theme }) => theme.color.focus};
  }
`;

const Input = styled.input`
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.color.textOnLight};
  font-size: ${({ theme }) => theme.fontSize.lg};
  padding: ${({ theme }) => theme.space[2]} 0;
  &::placeholder {
    color: ${({ theme }) => theme.color.textMuted};
  }
  &:focus {
    outline: none;
    box-shadow: none;
  }
  &::-webkit-search-cancel-button {
    cursor: pointer;
  }
`;

const Submit = styled.button`
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: ${({ theme }) => theme.radius.pill};
  color: ${({ theme }) => theme.color.textOnLight};
  transition: background ${({ theme }) => theme.motion.base};
  &:hover {
    background: rgba(13, 31, 34, 0.08);
  }
  svg {
    width: 1.3rem;
    height: 1.3rem;
  }
`;

/** Pill search input with submit button. Controlled: pass value, onChange(value), onSubmit(value). */
const SearchField = ({ value, onChange, onSubmit, label = "Search books", placeholder }) => (
  <Form
    role="search"
    onSubmit={(e) => {
      e.preventDefault();
      onSubmit(value);
    }}
  >
    <label htmlFor="search-field" className="visually-hidden">
      {label}
    </label>
    <Input
      id="search-field"
      type="search"
      autoComplete="off"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
    <Submit type="submit" aria-label="Search">
      <BsSearch />
    </Submit>
  </Form>
);

export default SearchField;
