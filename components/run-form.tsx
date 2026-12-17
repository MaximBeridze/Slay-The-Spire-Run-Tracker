import { useState, type FormEvent } from "react";
import type { Run } from "@/lib/runs";

type Props = {
    onCreated: (run: Run) => void;
};

export function RunForm({ onCreated }: Props) {
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fields, setFields] = useState<Record<string, string>>({});

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const formElement = e.currentTarget;
        const form = new FormData(formElement);

        setPending(true);
        setError(null);
        setFields({});

        try {
            const res = await fetch("/api/runs", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    character: form.get("character"),
                    ascension: Number(form.get("ascension")),
                    mode: form.get("mode"),
                    result: form.get("result"),
                    deck: String(form.get("deck") ?? "")
                        .split(",")
                        .map(card => card.trim())
                        .filter(Boolean),
                    relics: String(form.get("relics") ?? "")
                        .split(",")
                        .map(relic => relic.trim())
                        .filter(Boolean),
                }),
            });

            const body = await res.json();

            if (!res.ok) {
                setError(body.error);
                setFields(body.fields ?? {});
                return;
            }

            onCreated(body);
            formElement.reset();

        } catch {
            setError("Could not save your run. Please try again.");
        } finally {
            setPending(false)
        }
    }

    return (
        <form onSubmit={onSubmit} className="mb-8 space-y-4 rounded border p-5">
            <h2 className="text-xl font-semibold">Log a run</h2>

            <p className="text-sm text-zinc-500">
                Record your latest climb through the Spire.
            </p>

            <div>
                <label htmlFor="character">Character</label>
                <input
                    id="character"
                    name="character"
                    placeholder="Ironclad"
                    className="block w-full rounded border p-2"
                />
                <p className="text-red-500">{fields.character}</p>
            </div>

            <div>
                <label htmlFor="ascension">Ascension</label>
                <input
                    id="ascension"
                    name="ascension"
                    type="number"
                    min={0}
                    max={10}
                    defaultValue={0}
                    required
                    className="block w-full rounded border p-2"
                />
                <p className="text-red-500">{fields.ascension}</p>
            </div>

            <div>
                <label htmlFor="mode">Game mode</label>
                <input
                    id="mode"
                    name="mode"
                    defaultValue="standard"
                    className="block w-full rounded border p-2"
                />
                <p className="text-red-500">{fields.mode}</p>
            </div>

            <div>
                <label htmlFor="result">Result</label>
                <select
                    id="result"
                    name="result"
                    defaultValue=""
                    className="block w-full rounded border p-2"
                >
                    <option value="" disabled>Choose a result</option>
                    <option value="win">Victory</option>
                    <option value="loss">Defeat</option>
                    <option value="abandoned">Abandoned</option>
                </select>
                <p className="text-red-500">{fields.result}</p>
            </div>

            <div>
                <label htmlFor="deck">Final deck</label>
                <textarea
                    id="deck"
                    name="deck"
                    placeholder="Strike, Defend, Bash"
                    className="block w-full rounded border p-2"
                />
                <p className="text-red-500">{fields.deck}</p>
            </div>

            <div>
                <label htmlFor="relics">Relics</label>
                <textarea
                    id="relics"
                    name="relics"
                    placeholder="Burning Blood, Anchor"
                    className="block w-full rounded border p-2"
                />
                <p className="text-red-500">{fields.relics}</p>
            </div>

            <button
                type="submit"
                disabled={pending}
                className="rounded border px-4 py-2 disabled:opacity-50"
            >
                {pending ? "Saving..." : "Save run"}
            </button>

            {error && <p role="alert" className="text-red-500">{error}</p>}
        </form>
    );
}