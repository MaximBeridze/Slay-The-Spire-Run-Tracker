import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { getRuns, createRun } from "@/lib/runs";
import { validateRunInput } from "@/lib/validate";
import { jsonError, readJson, serverError } from "@/lib/http";

export async function GET(request: NextRequest) {

  const result = request.nextUrl.searchParams.get("result");
  const allowedResults = ["win", "loss", "abandoned"];

  if (result !== null && !allowedResults.includes(result)) {
    return Response.json(
      { error: "result must be win, loss, or abandoned." },
      { status: 400 },
    );
  }

  try {
    const runs = await getRuns();

    const filteredRuns = result === null
      ? runs
      : runs.filter((run) => {
        return run.result === result;
      });

    return Response.json(filteredRuns);
  } catch (error) {
    console.error(error);

    return Response.json(
      { error: "Run history could not be loaded." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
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
    const run = await createRun(result.data);

    revalidatePath("/");
    revalidatePath("/runs");

    return Response.json(run, {
      status: 201,
    });
  } catch (error) {
    return serverError(error);
  }
}