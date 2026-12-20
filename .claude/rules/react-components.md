---
paths:
  - "src/**/*.tsx"
---

# React component rules (loaded only when working on .tsx files)

- Derive values during render; don't mirror props into `useState` or sync them with `useEffect`.
- `useEffect` is only for synchronising with something outside React. No data in this POC needs it.
- List keys must be stable domain IDs (`pkg.id`), never array indexes.
- Event handler props are named `on<Event>` (`onSelect`); internal handlers `handle<Event>` (`handleSubmit`).
- Forms: controlled inputs, each with a `<label htmlFor>`; validate on submit and show errors next to the field.
- No prop drilling past 2 levels; lift the state or compose with `children` instead.