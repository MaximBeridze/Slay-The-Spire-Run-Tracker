import { getRunById, updateRun, deleteRun } from "@/lib/runs";
import { jsonError, readJson, serverError } from "@/lib/http";
import { validateRunInput } from "@/lib/validate";
import { revalidatePath } from "next/cache";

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

export async function PUT(
    request: Request,
    { params }: Context
) {
    const parsed = await readJson(request);

    if (!parsed.ok) return parsed.response;

    const result = validateRunInput(parsed.body);

    if (!result.ok) {
        return jsonError(
            422,
            "Invalid run",
            result.fields
        );
    }

    try {
        const { id } = await params;

        const run = await updateRun(id, result.data);

        if (!run) {
            return jsonError(404, "Run not found");
        }

        revalidatePath("/");
        revalidatePath("/runs");
        revalidatePath(`/runs/${id}`);

        return Response.json(run);
    } catch (error) {
        return serverError(error);
    }
}

export async function DELETE(
    _request: Request,
    { params }: Context
) {
    try {
        const { id } = await params;

        const deleted = await deleteRun(id);

        if (!deleted) {
            return jsonError(404, "Run not found");
        }

        revalidatePath("/");
        revalidatePath("/runs");
        revalidatePath(`/runs/${id}`);

        return new Response(null, { status: 204 });
    } catch (error) {
        return serverError(error);
    }
}