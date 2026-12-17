import { useState, type FormEvent } from "react";
import type { Run } from "@/lib/runs";

type Props = {
    editingRun: Run | null;
    onSaved: (run: Run) => void;
    onCancel: () => void;
};

export function RunForm({ editingRun, onSaved, onCancel }: Props) {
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
            const url = editingRun
                ? `/api/runs/${editingRun.id}`
                : "/api/runs";

            const res = await fetch(url, {
                method: editingRun ? "PUT" : "POST",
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

            onSaved(body);
            formElement.reset();

        } catch {
            setError("Could not save your run. Please try again.");
        } finally {
            setPending(false)
        }
    }

    return (
        <form onSubmit={onSubmit} className="mb-8 space-y-4 rounded border p-5">
            <h2 className="text-xl font-semibold">
                {editingRun ? "Edit run" : "Log a run"}
            </h2>

            <p className="text-sm text-zinc-500">
                {editingRun
                    ? "Update the details of your previous climb."
                    : "Record your latest climb through the Spire."}
            </p>

            <div>
                <label htmlFor="character">Character</label>
                <input
                    id="character"
                    name="character"
                    defaultValue={editingRun?.character ?? ""}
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
                    defaultValue={editingRun?.ascension ?? 0}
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
                    defaultValue={editingRun?.mode ?? "standard"}
                    className="block w-full rounded border p-2"
                />
                <p className="text-red-500">{fields.mode}</p>
            </div>

            <div>
                <label htmlFor="result">Result</label>
                <select
                    id="result"
                    name="result"
                    defaultValue={editingRun?.result ?? ""}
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
                    defaultValue={editingRun?.deck.join(", ") ?? ""}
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
                    defaultValue={editingRun?.relics.join(", ") ?? ""}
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
                {pending ? "Saving..." : editingRun ? "Save changes" : "Save run"}
            </button>
            {editingRun && (
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={pending}
                    className="ml-4 rounded border px-4 py-2"
                >
                    Cancel
                </button>
            )}

            {error && <p role="alert" className="text-red-500">{error}</p>}
        </form>
    );
}