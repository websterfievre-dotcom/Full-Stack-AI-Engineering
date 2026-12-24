import { render,screen, fireEvent,waitFor } from "@testing-library/react";
import { describe,it,expect,vi } from "vitest";
import TodoList from "./TodoList";
const task={id:"1",userId:"owner",title:"Study",description:"React",completed:false,createdAt:1,updatedAt:1};
function setup(){
 const onToggle=vi.fn(async()=>{}),onEdit=vi.fn(async()=>{}),onDelete=vi.fn(async()=>{});
 render(<TodoList tasks={[task]} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete}/>);
 return {onToggle,onEdit,onDelete};
}
describe("TodoList",()=>{
 it("renders title and description, toggles",async()=>{
  const {onToggle}=setup();
  expect(screen.getByText("React")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("checkbox"));await waitFor(()=>expect(onToggle).toHaveBeenCalledWith(task));
 });
 it("edits both fields",async()=>{
  const {onEdit}=setup();fireEvent.click(screen.getByRole("button",{name:"Edit"}));
  fireEvent.change(screen.getByLabelText("Edit title"),{target:{value:"Java"}});
  fireEvent.change(screen.getByLabelText("Edit description"),{target:{value:"Spring Boot"}});
  fireEvent.click(screen.getByRole("button",{name:"Save"}));
  await waitFor(()=>expect(onEdit).toHaveBeenCalledWith("1","Java","Spring Boot"));
 });
});
