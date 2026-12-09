import { JSDOM } from "jsdom";
import { Defuddle } from "defuddle/node";

import { parseHttpUrl, type ConvertErrorCode, type ConvertResult } from "./shared";

export class ConvertError extends Error {
  constructor(public code: ConvertErrorCode) {
    super(code);
  }
}

export { parseHttpUrl };

export async function convertUrl(input: string): Promise<ConvertResult> {
  const url = parseHttpUrl(input);
  if (!url) throw new ConvertError("invalid-url");

  let html: string;
  try {
    const res = await fetch(url, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; FeedMe/1.0)", accept: "text/html,*/*" },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    html = await res.text();
  } catch {
    throw new ConvertError("fetch-failed");
  }

  const dom = new JSDOM(html, { url: url.href });
  const result = await Defuddle(dom, url.href, { markdown: true });
  const markdown = result.content?.trim() ?? "";
  if (!markdown) throw new ConvertError("empty-content");

  return { title: result.title?.trim() || url.hostname, author: result.author?.trim() ?? "", markdown };
}
