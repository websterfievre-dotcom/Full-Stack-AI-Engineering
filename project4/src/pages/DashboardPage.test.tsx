import { render,screen, fireEvent,waitFor } from "@testing-library/react";
import { describe,it,expect,vi,beforeEach } from "vitest";
import DashboardPage from "./DashboardPage";
const mocks=vi.hoisted(()=>({
 user:{uid:"owner",email:"owner@example.test",emailVerified:true,reload:vi.fn(async()=>{}),getIdToken:vi.fn(async()=>"fake-token")},
 send:vi.fn(async(_token:string)=>{}),
 subscribe:vi.fn(),
}));
vi.mock("../context/AuthContext",()=>({useAuth:()=>({currentUser:mocks.user,loading:false})}));
vi.mock("../services/authService",()=>({logoutUser:vi.fn(async()=>{}),requestEmailVerification:vi.fn(async()=>{})}));
vi.mock("../services/taskService",()=>({createTask:vi.fn(async()=>{}),toggleTaskCompleted:vi.fn(async()=>{}),updateTaskTitle:vi.fn(async()=>{}),deleteTask:vi.fn(async()=>{}),subscribeToTasks:mocks.subscribe}));
vi.mock("../services/emailService",()=>({sendTaskSummary:mocks.send}));
describe("Dashboard task summary",()=>{
 beforeEach(()=>{
   mocks.send.mockReset().mockResolvedValue(undefined);
   mocks.subscribe.mockImplementation((_uid,onData)=>{onData([{id:"1",userId:"owner",title:"Study",description:"Java",completed:false,createdAt:1,updatedAt:1}]);return ()=>{};});
 });
 it("subscribes to the authenticated user and uses token to request summary",async()=>{
   render(<DashboardPage/>);expect(screen.getByText("Study")).toBeInTheDocument();
   expect(mocks.subscribe).toHaveBeenCalledWith("owner",expect.any(Function),expect.any(Function));
   fireEvent.click(screen.getByRole("button",{name:"Send summary by email"}));
   await waitFor(()=>expect(mocks.send).toHaveBeenCalledWith("fake-token"));
   expect(await screen.findByText("Email submitted successfully.")).toBeInTheDocument();
 });
 it("displays a failed email request",async()=>{
   mocks.send.mockRejectedValueOnce(new Error("SES unavailable"));
   render(<DashboardPage/>);
   fireEvent.click(screen.getByRole("button",{name:"Send summary by email"}));
   expect(await screen.findByText("SES unavailable")).toBeInTheDocument();
 });
});
