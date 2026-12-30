"use client";

import { FormEvent, useState } from "react";

export default function GlobalSearch() {
  const [query, setQuery] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.querySelector("input");
    const value = query.trim();
    if (value.length < 2) {
      input?.setCustomValidity("Enter at least 2 characters.");
      input?.reportValidity();
      return;
    }
    window.location.assign(`/search?query=${encodeURIComponent(value)}`);
  }
  return <form className="global-search" role="search" onSubmit={submit}><span>⌕</span><input aria-label="Search campaigns and creators" placeholder="Search campaigns or creators…" minLength={2} value={query} onChange={(event) => { event.currentTarget.setCustomValidity(""); setQuery(event.target.value); }} /><kbd>↵</kbd></form>;
}
