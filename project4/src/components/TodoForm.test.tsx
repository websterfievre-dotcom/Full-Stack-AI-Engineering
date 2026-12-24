import {render,screen,fireEvent,waitFor} from "@testing-library/react";
import {describe,it,expect,vi} from "vitest";
import TodoForm from "./TodoForm";
describe("TodoForm",()=>{
  it("rejects whitespace-only title",async()=>{
    const create=vi.fn(async()=>{});render(<TodoForm onCreate={create}/>);
    fireEvent.change(screen.getByLabelText("Title"),{target:{value:"   "}});
    fireEvent.click(screen.getByRole("button",{name:"Add"}));
    expect(await screen.findByRole("alert")).toHaveTextContent("required");
    expect(create).not.toHaveBeenCalled();
  });
  it("submits trimmed title and description",async()=>{
    const create=vi.fn(async()=>{});render(<TodoForm onCreate={create}/>);
    fireEvent.change(screen.getByLabelText("Title"),{target:{value:"  Study  "}});
    fireEvent.change(screen.getByLabelText("Description"),{target:{value:"  React  "}});
    fireEvent.click(screen.getByRole("button",{name:"Add"}));
    await waitFor(()=>expect(create).toHaveBeenCalledWith("Study","React"));
    await waitFor(()=>expect(screen.getByLabelText("Title")).toHaveValue(""));
  });
  it("shows write errors",async()=>{
    render(<TodoForm onCreate={async()=>{throw new Error("failed")}}/>);
    fireEvent.change(screen.getByLabelText("Title"),{target:{value:"Test"}});
    fireEvent.click(screen.getByRole("button",{name:"Add"}));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not create task");
  });
});
