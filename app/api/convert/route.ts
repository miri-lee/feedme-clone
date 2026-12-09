import { ConvertError, convertUrl } from "@/features/url-to-markdown/convert";

const STATUS = { "invalid-url": 400, "fetch-failed": 502, "empty-content": 422 } as const;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  try {
    return Response.json(await convertUrl(typeof body?.url === "string" ? body.url : ""));
  } catch (e) {
    const code = e instanceof ConvertError ? e.code : "fetch-failed";
    return Response.json({ error: code }, { status: STATUS[code] });
  }
}
