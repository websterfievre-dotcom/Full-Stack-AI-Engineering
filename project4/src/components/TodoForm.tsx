import { useState } from "react";
import type { FormEvent } from "react";
import { validateTask } from "../utils/tasks";

export default function TodoForm({ onCreate }: { onCreate: (title: string, description: string) => Promise<void> }) {
  const [title,setTitle]=useState("");
  const [description,setDescription]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const validation=validateTask(title,description);
    setError(validation);
    if(validation) return;
    setBusy(true);
    try { await onCreate(title.trim(),description.trim()); setTitle("");setDescription(""); }
    catch { setError("Could not create task. Try again."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="flex flex-col gap-2">
    <label htmlFor="new-title" className="text-sm font-medium text-gray-700">Title</label>
    <input id="new-title" placeholder="New task" maxLength={120} value={title} onChange={e=>setTitle(e.target.value)} className="border rounded-md px-3 py-2" />
    <label htmlFor="new-description" className="text-sm font-medium text-gray-700">Description</label>
    <textarea id="new-description" placeholder="Task description (optional)" maxLength={1000} value={description} onChange={e=>setDescription(e.target.value)} className="border rounded-md px-3 py-2" />
    {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}
    <button type="submit" disabled={busy} className="bg-blue-600 text-white px-4 py-2 rounded-md disabled:opacity-50">{busy?"Adding...":"Add"}</button>
  </form>;
}
