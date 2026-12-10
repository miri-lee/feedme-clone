"use client";

import { SaveButton } from "@/features/saved-articles/save-button";
import { Converter } from "@/features/url-to-markdown/converter";

/** Home composes conversion with saving; the two features don't know each other. */
export function HomeConverter({ signedIn }: { signedIn: boolean }) {
  return (
    <Converter
      renderExportActions={({ url, title, author, markdown }) => (
        <SaveButton signedIn={signedIn} article={{ url, title, author, markdown }} />
      )}
    />
  );
}
