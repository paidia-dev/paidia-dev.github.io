/** Answers `/api/programs/<key>`: the programs of one user, by key. */
export async function programs(
  request: Request,
  kept: Map<string, { program: object; version: string }>, // your database
): Promise<Response> {
  const key = decodeURIComponent(new URL(request.url).pathname.split("/programs/")[1] ?? "");
  const now = kept.get(key);
  const answer = (status: number) => new Response(null, { status });

  switch (request.method) {
    case "GET":
      if (!now) return key ? answer(404) : Response.json({ entries: [] });
      // The user wrote it. One that came by a link says "foreign" itself, and keeps that.
      return Response.json(
        { provenance: "reader", ...now.program },
        { headers: { ETag: now.version } },
      );
    case "PUT": {
      // Somebody saved a newer version, on another computer perhaps: it stays.
      const expected = request.headers.get("If-Match");
      if (expected && expected !== now?.version) return answer(412);
      if (request.headers.get("If-None-Match") === "*" && now) return answer(412);
      const version = `"${crypto.randomUUID()}"`;
      kept.set(key, { program: await request.json(), version });
      const updated = new Date().toISOString();
      return Response.json({ key, updated }, { headers: { ETag: version } });
    }
    case "DELETE":
      kept.delete(key);
      return answer(204);
    default:
      return answer(405);
  }
}
