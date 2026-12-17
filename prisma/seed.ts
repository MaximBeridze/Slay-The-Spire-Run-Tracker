import "dotenv/config";
import { readFile } from "node:fs/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import type { Run } from "../lib/runs";

const prisma = new PrismaClient({
    adapter: new PrismaPg({
        connectionString: process.env.DATABASE_URL
    })
});

async function main() {
    const contents = await readFile("data/runs.mock.json", "utf8")

    const runs: Run[] = JSON.parse(contents)

    for (const run of runs) {
        const slug = run.character.toLowerCase();

        const character = await prisma.character.upsert({
            where: {
                slug: slug
            },
            update: {},
            create: {
                name: run.character,
                slug: slug
            }
        });

        const savedRun = await prisma.run.upsert({
            where: {
                id: run.id
            },
            update: {},
            create: {
                id: run.id,
                characterId: character.id,
                ascension: run.ascension,
                mode: run.mode,
                result: run.result,
                deck: run.deck,
                relics: run.relics
            }
        });

        console.log(savedRun);
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());