import "server-only";
import { Prisma } from "@/generated/prisma/client";

export type ApiError = {
  error: string;
  fields?: Record<string, string>;
};

export function jsonError(
  status: number,
  error: string,
  fields?: Record<string, string>,
) {
  const body: ApiError = fields ? { error, fields } : { error };

  return Response.json(
    body,
    { status },
  );
}

export async function readJson(
  request: Request,
): Promise<
  | { ok: true; body: unknown }
  | { ok: false; response: Response }
> {
  try {
    return {
      ok: true,
      body: await request.json(),
    };
  } catch {
    return {
      ok: false,
      response: jsonError(
        400,
        "The body must be valid JSON",
      ),
    };
  }
}

export function serverError(err: unknown) {
  if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === "P2002"
  ) {
    return jsonError(409, "A record with this value already exists");
  }

  console.error(err);

  return jsonError(
    500,
    "Something went wrong on the server",
  );
}