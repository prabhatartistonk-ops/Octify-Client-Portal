import { useState } from "react";

export const PAGE_SIZES = [25, 50, 100];

/*
  Pages through a list. `resetKey` is anything that changes when the filters change (a string works best):
  a new key starts again from page 1, without an effect.
*/
export function usePagination(rows, resetKey = "") {
  const [pageSize, setSize] = useState(PAGE_SIZES[0]);
  const [state, setState] = useState({ key: resetKey, page: 1 });
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(state.key === resetKey ? state.page : 1, pages);
  return {
    page,
    pages,
    pageSize,
    total: rows.length,
    shown: rows.slice((page - 1) * pageSize, page * pageSize),
    setPage: (next) => setState({ key: resetKey, page: next }),
    setPageSize: (size) => {
      setSize(size);
      setState({ key: resetKey, page: 1 });
    },
  };
}
