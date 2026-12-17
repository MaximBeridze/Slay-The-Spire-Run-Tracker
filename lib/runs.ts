import "server-only";
import { readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";

export type Run = {
  id: string;
  character: string;
  ascension: number;
  mode: string;
  result: "win" | "loss" | "abandoned";
  deck: string[];
  relics: string[];
};

export type RunInput = Omit<Run, "id">;

const runsFile = path.join(
  process.cwd(),
  "data",
  "runs.mock.json",
);

export async function getRuns(): Promise<Run[]> {
  const contents = await readFile(
    runsFile,
    "utf8",
  );

  return JSON.parse(contents);
}

export async function createRun(
  input: RunInput
): Promise<Run> {
  const runs = await getRuns();

  const run: Run = {
    ...input,
    id: randomUUID(),
  };

  await writeFile(
    runsFile,
    JSON.stringify([...runs, run], null, 2) + "\n"
  );

  return run;
}