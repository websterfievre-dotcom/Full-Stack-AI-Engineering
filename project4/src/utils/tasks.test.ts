import {it,expect} from "vitest";
import {validateTask,filterTasks} from "./tasks";
const task={id:"1",userId:"a",title:"Study",description:"",completed:false,createdAt:1,updatedAt:1};
it("validates task size and whitespace",()=>{
 expect(validateTask("  ","")).toContain("required");
 expect(validateTask("x".repeat(121),"")).toContain("120");
 expect(validateTask("x","y".repeat(1001))).toContain("1,000");
 expect(validateTask("Study","React")).toBe("");
});
it("filters without changing the complete task list",()=>{
 const tasks=[task,{...task,id:"2",completed:true}];
 expect(filterTasks(tasks,"pending")).toEqual([task]);
 expect(filterTasks(tasks,"completed")).toHaveLength(1);
 expect(filterTasks(tasks,"all")).toHaveLength(2);
});
