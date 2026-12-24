import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { logoutUser, requestEmailVerification } from "../services/authService";
import { createTask, toggleTaskCompleted, updateTaskTitle, deleteTask, subscribeToTasks } from "../services/taskService";
import { sendTaskSummary } from "../services/emailService";
import type { Task, TaskFilter } from "../types/Task";
import TodoForm from "../components/TodoForm";
import TodoList from "../components/TodoList";
import { filterTasks } from "../utils/tasks";

export default function DashboardPage() {
  const {currentUser}=useAuth();
  const [tasks,setTasks]=useState<Task[]>([]);
  const [loadingTasks,setLoadingTasks]=useState(true);
  const [taskError,setTaskError]=useState("");
  const [filter,setFilter]=useState<TaskFilter>("all");
  const [emailStatus,setEmailStatus]=useState<"idle"|"sending"|"success"|"error">("idle");
  const [emailMessage,setEmailMessage]=useState("");
  const [verified,setVerified]=useState(Boolean(currentUser?.emailVerified));
  const uid=currentUser?.uid;
  useEffect(()=>{
    if(!uid)return;
    let active=true;
    const unsubscribe=subscribeToTasks(uid,data=>{if(active){setTasks(data);setTaskError("");setLoadingTasks(false);}},
      ()=>{if(active){setTasks([]);setTaskError("Could not load tasks. Try refreshing.");setLoadingTasks(false);}});
    return ()=>{active=false;unsubscribe();};
  },[uid]);

  async function refreshVerification() {
    try {
      await currentUser?.reload();
      setVerified(Boolean(currentUser?.emailVerified));
      setEmailMessage(currentUser?.emailVerified?"Email verified. You can send your summary.":"Check your inbox and verify your address.");
    }catch{setEmailMessage("Could not check email verification.");}
  }
  async function verifyAddress() {
    try{await requestEmailVerification();setEmailMessage("Verification email requested. Check your inbox, then refresh verification.");}
    catch{setEmailMessage("Could not request email verification.");}
  }
  async function handleSendSummary() {
    if(!currentUser || emailStatus==="sending")return;
    setEmailStatus("sending");setEmailMessage("");
    try {
      await currentUser.reload();
      if(!currentUser.emailVerified){setVerified(false);throw new Error("Verify your email address first.");}
      await sendTaskSummary(await currentUser.getIdToken(true));
      setEmailStatus("success");setEmailMessage("Email submitted successfully.");
    } catch(error) {
      setEmailStatus("error");setEmailMessage(error instanceof Error?error.message:"Could not send email.");
    }
  }
  return <div className="min-h-screen bg-gray-100 p-4 sm:p-8">
    <div className="max-w-xl mx-auto bg-white rounded-lg shadow-md p-4 sm:p-6 flex flex-col gap-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <p className="text-sm text-gray-600 break-all">{currentUser?.email}</p>
        <button onClick={()=>void logoutUser().catch(()=>setTaskError("Could not sign out."))} className="bg-red-600 text-white px-3 py-1 rounded-md text-sm">Sign out</button>
      </div>
      <h1 className="text-xl font-semibold text-gray-800">My Tasks</h1>
      <div className="flex flex-col gap-2">
        {!verified && <div className="flex flex-col gap-1 text-sm text-gray-700">
          <p>Verify your email address before sending a summary.</p>
          <button onClick={()=>void verifyAddress()} className="text-blue-700 underline text-left">Send verification email</button>
          <button onClick={()=>void refreshVerification()} className="text-blue-700 underline text-left">Refresh verification</button>
        </div>}
        <button onClick={()=>void handleSendSummary()} disabled={!verified || emailStatus==="sending" || loadingTasks || Boolean(taskError)} className="bg-purple-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50">
          {emailStatus==="sending"?"Sending...":"Send summary by email"}
        </button>
        {emailMessage && <p role="status" className={emailStatus==="error"?"text-red-700 text-sm":"text-gray-700 text-sm"}>{emailMessage}</p>}
      </div>
      {uid && <TodoForm onCreate={(title,description)=>createTask(uid,title,description)}/>}
      <label className="text-sm text-gray-700">Filter:
        <select value={filter} onChange={e=>setFilter(e.target.value as TaskFilter)} className="ml-2 border rounded p-1">
          <option value="all">All</option><option value="pending">Pending</option><option value="completed">Completed</option>
        </select>
      </label>
      {loadingTasks && <p role="status" className="text-gray-500">Loading tasks...</p>}
      {taskError && <p role="alert" className="text-red-700">{taskError}</p>}
      {!loadingTasks && !taskError && filterTasks(tasks,filter).length===0 && <p className="text-gray-500">No tasks in this view.</p>}
      {!loadingTasks && !taskError && <TodoList tasks={filterTasks(tasks,filter)}
        onToggle={task=>toggleTaskCompleted(task.id,!task.completed)} onEdit={updateTaskTitle} onDelete={deleteTask}/>}
    </div>
  </div>;
}
