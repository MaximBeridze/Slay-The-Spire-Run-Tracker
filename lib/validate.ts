import type { RunInput } from "@/lib/runs";

export type FieldErrors = Record<string, string>;

export type Validation<T> =
  | { ok: true; data: T }
  | { ok: false; fields: FieldErrors };

function asObject(body: unknown): Record<string, unknown> {
  return typeof body === "object" &&
    body !== null &&
    !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : {};
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) &&
    value.every(item =>
      typeof item === "string" && item.trim().length > 0
    );
}

export function validateRunInput(
  body: unknown
): Validation<RunInput> {
  const input = asObject(body);
  const fields: FieldErrors = {};

  const character = typeof input.character === "string"
    ? input.character.trim()
    : "";

  if (!character) {
    fields.character = "Character is required.";
  }

  const ascension = input.ascension;

  if (
    typeof ascension !== "number" ||
    !Number.isInteger(ascension) ||
    ascension > 10 ||
    ascension < 0
  ) {
    fields.ascension = "Ascension must be an integer between 0 and 10.";
  }

  const mode = typeof input.mode === "string"
    ? input.mode.trim()
    : "";

  if (!mode) {
    fields.mode = "Game mode is required.";
  }

  const result = input.result;

  if (
    result !== "win" &&
    result !== "loss" &&
    result !== "abandoned"
  ) {
    fields.result = "Invalid run result.";
  }

  const deck = input.deck;
  const relics = input.relics;

  if (!isStringArray(deck)) {
    fields.deck = "Deck must be a list of cards.";
  }

  if (!relics || !isStringArray(relics)) {
    fields.relics = "Relics must be a list of relics.";
  }

  if (Object.keys(fields).length > 0) {
    return { ok: false, fields };
  }

  return {
    ok: true,
    data: {
      character,
      ascension: ascension as number,
      mode,
      result: result as RunInput["result"],
      deck: deck as string[],
      relics: relics as string[],
    },
  };
}