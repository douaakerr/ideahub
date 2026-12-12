import { NextResponse } from "next/server";

const DEFAULT_MAX_BODY_BYTES = 32 * 1024;

export async function parseJsonBody(
  request: Request,
  maxBytes = DEFAULT_MAX_BODY_BYTES
): Promise<{ data: unknown; error: null } | { data: null; error: NextResponse }> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);

  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return {
      data: null,
      error: NextResponse.json({ error: "Request body is too large" }, { status: 413 }),
    };
  }

  if (!request.body) {
    return {
      data: null,
      error: NextResponse.json({ error: "Request body is required" }, { status: 400 }),
    };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return {
          data: null,
          error: NextResponse.json({ error: "Request body is too large" }, { status: 413 }),
        };
      }
      chunks.push(value);
    }

    const body = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }

    const data: unknown = JSON.parse(new TextDecoder().decode(body));
    return { data, error: null };
  } catch {
    return {
      data: null,
      error: NextResponse.json({ error: "Invalid JSON request body" }, { status: 400 }),
    };
  } finally {
    reader.releaseLock();
  }
}
