import { getRunById } from "@/lib/runs";
import { jsonError, serverError } from "@/lib/http";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: Request,
  { params }: Context
) {
  try {
    const { id } = await params;

    const run = await getRunById(id);

    if (!run) {
      return jsonError(404, "Run not found");
    }

    return Response.json(run);
  } catch (error) {
    return serverError(error);
  }
}