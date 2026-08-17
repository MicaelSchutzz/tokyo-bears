"use client";

import { useState } from "react";
import DailyEntryForm, { hoje, type EntryData } from "@/components/DailyEntryForm";
import EntriesTable from "@/components/EntriesTable";

export default function ActivityPanel({ entries }: { entries: EntryData[] }) {
  const [data, setData] = useState(hoje());

  function editarDia(dia: string) {
    setData(dia);
    document.getElementById("registro-dia")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <div className="mb-6">
        <DailyEntryForm entries={entries} data={data} onDataChange={setData} />
      </div>
      <div className="card p-4 sm:p-5">
        <h3 className="mb-3 font-display text-xl tracking-wider text-cream">Histórico do mês</h3>
        <EntriesTable entries={entries} onEdit={editarDia} />
      </div>
    </>
  );
}
