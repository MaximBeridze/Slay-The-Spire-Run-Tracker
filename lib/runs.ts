import "server-only";
import { prisma } from "./prisma";
import { Prisma } from "@/generated/prisma/client";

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

export async function getRuns(): Promise<Run[]> {
  const runs = await prisma.run.findMany({
    include: {
      character: true
    }
  });

  return runs.map((run) => ({
    id: run.id,
    character: run.character.name,
    ascension: run.ascension,
    mode: run.mode,
    result: run.result,
    deck: run.deck,
    relics: run.relics
  }));
}

export async function getRunById(
  id: string
): Promise<Run | undefined> {
  const run = await prisma.run.findUnique({
    where: {
      id: id
    },
    include: {
      character: true
    }
  });

  if (!run) return undefined;

  return {
    id: run.id,
    character: run.character.name,
    ascension: run.ascension,
    mode: run.mode,
    result: run.result,
    deck: run.deck,
    relics: run.relics
  };
}

export async function createRun(input: RunInput): Promise<Run> {
  const slug = input.character.toLowerCase();

  const run = await prisma.run.create({
    data: {
      character: {
        connectOrCreate: {
          where: { slug: slug },
          create: {
            name: input.character,
            slug: slug
          }
        }
      },
      ascension: input.ascension,
      mode: input.mode,
      result: input.result,
      deck: input.deck,
      relics: input.relics
    },
    include: {
      character: true
    }
  });

  return {
    ...input,
    id: run.id,
    character: run.character.name
  };
}

export async function updateRun(
  id: string,
  input: RunInput
): Promise<Run | undefined> {
  const slug = input.character.toLowerCase();

  try {
    const run = await prisma.run.update({
      where: { id: id },
      data: {
        character: {
          connectOrCreate: {
            where: { slug: slug },
            create: {
              name: input.character,
              slug: slug
            }
          }
        },
        ascension: input.ascension,
        mode: input.mode,
        result: input.result,
        deck: input.deck,
        relics: input.relics,
        editCount: { increment: 1 }
      },
      include: {
        character: true
      }
    });

    return {
      ...input,
      id: run.id,
      character: run.character.name
    };

  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      (error.code === "P2025" || error.code === "P2003")
    ) {
      return undefined;
    }

    throw error;
  }
}

export async function deleteRun(id: string): Promise<boolean> {
  try {
    await prisma.run.delete({
      where: {
        id: id
      }
    });

    return true;

  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      (error.code === "P2025" || error.code === "P2003")
    ) {
      return false;
    }

    throw error;
  }
}