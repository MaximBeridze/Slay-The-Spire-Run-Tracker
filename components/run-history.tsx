"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Run } from "@/lib/runs";
import { RunForm } from "@/components/run-form";

export function RunHistory({ initialRuns }: { initialRuns: Run[] }) {
    const [runs, setRuns] = useState(initialRuns);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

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

    return (
        <section>
            {!loading && (
                <RunForm onCreated={(run) => {setRuns((previousRuns) => [...previousRuns, run])}}/>
            )}
            {loading && <p role="status">Refreshing run history...</p>}
            {failed && <p role="alert">Run history could not be refreshed.</p>}

            {runs.length === 0 ? (
                <p>No runs logged yet.</p>
            ) : (
                <ul>
                    {runs.map((run) => (
                        <li key={run.id}>
                            <Link href={`/runs/${run.id}`}>
                                {run.character} · Ascension {run.ascension} · {run.result}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}