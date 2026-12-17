"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Run } from "@/lib/runs";
import { RunForm } from "@/components/run-form";

export function RunHistory({ initialRuns }: { initialRuns: Run[] }) {
    const [runs, setRuns] = useState(initialRuns);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [editingRun, setEditingRun] = useState<Run | null>(null);


    useEffect(() => {
        fetch("/api/runs")
            .then((res) => {
                if (!res.ok) throw new Error("Run history could not be refreshed.")

                return res.json();
            })
            .then((data: Run[]) => {
                setRuns(data);
            })
            .catch(() => {
                setFailed(true)
            })
            .finally(() => {
                setLoading(false)
            });
    }, []);

    async function handleDelete(id: string) {
        if (!confirm("Are you sure you want to delete this run?")) return;

        setDeletingId(id);
        setDeleteError(null);

        try {
            const res = await fetch(`/api/runs/${id}`, {
                method: "DELETE"
            });

            if (!res.ok) {
                throw new Error();
            }

            setRuns(previousRuns =>
                previousRuns.filter(run => run.id !== id)
            );
            setEditingRun(current => current?.id === id ? null : current);

        } catch {
            setDeleteError("Could not delete the run. Please try again.");
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <section>
            {!loading && (
                <RunForm
                    key={editingRun?.id ?? "new"}
                    editingRun={editingRun}
                    onCancel={() => setEditingRun(null)}
                    onSaved={(savedRun) => {
                        if (editingRun) {
                            setRuns(previousRuns =>
                                previousRuns.map(run =>
                                    run.id === savedRun.id ? savedRun : run
                                )
                            );
                        } else {
                            setRuns(previousRuns => [...previousRuns, savedRun]);
                        }

                        setEditingRun(null);
                    }}
                />
            )}
            {loading && <p role="status">Refreshing run history...</p>}
            {failed && <p role="alert">Run history could not be refreshed.</p>}
            {deleteError && (
                <p role="alert" className="text-red-500">
                    {deleteError}
                </p>
            )}

            {runs.length === 0 ? (
                <p>No runs logged yet.</p>
            ) : (
                <ul>
                    {runs.map((run) => (
                        <li key={run.id}>
                            <Link href={`/runs/${run.id}`}>
                                {run.character} · Ascension {run.ascension} · {run.result}
                            </Link>
                            <button
                                type="button"
                                onClick={() => setEditingRun(run)}
                                disabled={deletingId !== null || loading}
                                className="ml-4 text-blue-500 hover:underline"
                            >
                                Edit
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDelete(run.id)}
                                disabled={deletingId !== null || loading}
                                className="ml-4 text-red-500 hover:underline disabled:opacity-50"
                            >
                                {deletingId === run.id ? "Deleting..." : "Delete"}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}