import { useState } from "react";
import type { Task } from "../types/Task";
import { validateTask } from "../utils/tasks";
interface Props {
  tasks: Task[];
  onToggle: (task: Task) => Promise<void>;
  onEdit: (id: string, title: string, description: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}
export default function TodoList({tasks,onToggle,onEdit,onDelete}: Props) {
  const [editing,setEditing]=useState<string|null>(null);
  const [title,setTitle]=useState("");
  const [desc,setDesc]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  async function action(fn:()=>Promise<void>, message:string) {
    if(busy)return;
    setError("");setBusy(true);
    try{await fn();}catch{setError(message);}finally{setBusy(false);}
  }
  function begin(task: Task) {setEditing(task.id);setTitle(task.title);setDesc(task.description??"");setError("");}
  async function save(id: string) {
    const validation=validateTask(title,desc);
    if(validation){setError(validation);return;}
    await action(async()=>{await onEdit(id,title.trim(),desc.trim());setEditing(null);},"Could not save task.");
  }
  return <>
    {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}
    <ul className="flex flex-col gap-2">
      {tasks.map(task=><li key={task.id} className="flex flex-col sm:flex-row gap-2 border rounded-md px-3 py-2">
        <label className="flex items-start gap-2 flex-1 min-w-0">
          <input type="checkbox" checked={task.completed} disabled={busy} aria-label={`Complete ${task.title}`} onChange={()=>void action(()=>onToggle(task),"Could not update task.")} className="mt-1"/>
          <span className={"break-words min-w-0 "+(task.completed?"line-through text-gray-500":"")}>
            {task.title}
            {task.description && <span className="block text-sm text-gray-600">{task.description}</span>}
          </span>
        </label>
        {editing===task.id?
          <div className="flex flex-col gap-2 flex-1 min-w-0">
            <input aria-label="Edit title" value={title} maxLength={120} onChange={e=>setTitle(e.target.value)} className="border rounded px-2 py-1 w-full"/>
            <textarea aria-label="Edit description" value={desc} maxLength={1000} onChange={e=>setDesc(e.target.value)} className="border rounded px-2 py-1 w-full"/>
            <div className="flex gap-3">
              <button disabled={busy} onClick={()=>void save(task.id)} className="text-green-700 font-medium">Save</button>
              <button disabled={busy} onClick={()=>setEditing(null)} className="text-gray-600">Cancel</button>
            </div>
          </div>:
          <div className="flex gap-3 text-sm">
            <button disabled={busy} onClick={()=>begin(task)} className="text-blue-700">Edit</button>
            <button disabled={busy} onClick={()=>{if(window.confirm("Are you sure you want to delete this task?"))void action(()=>onDelete(task.id),"Could not delete task.");}} className="text-red-700">Delete</button>
          </div>}
      </li>)}
    </ul>
  </>;
}
