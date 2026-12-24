// @vitest-environment node
import { beforeAll,afterAll,it,expect } from "vitest";
import { initializeTestEnvironment, assertFails, assertSucceeds, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, setDoc, getDoc, updateDoc, deleteDoc, collection, getDocs, query, where } from "firebase/firestore";
import { readFileSync } from "node:fs";
let env: RulesTestEnvironment;
const projectId="demo-task4";
const task={userId:"alice",title:"Study",description:"",completed:false,createdAt:1,updatedAt:1};
beforeAll(async()=>{
 env=await initializeTestEnvironment({projectId,firestore:{host:"127.0.0.1",port:8080,rules:readFileSync("firestore.rules","utf8")}});
 await env.clearFirestore();
});
afterAll(async()=>{await env?.cleanup()});
it("enforces ownership and immutable userId",async()=>{
 const alice=env.authenticatedContext("alice").firestore(), bob=env.authenticatedContext("bob").firestore(), guest=env.unauthenticatedContext().firestore();
 const aliceRef=doc(alice,"tasks","a"),bobRef=doc(bob,"tasks","a");
 await assertSucceeds(setDoc(aliceRef,task));
 await assertSucceeds(getDoc(aliceRef));
 await assertFails(getDoc(bobRef));
 await assertFails(getDoc(doc(guest,"tasks","a")));
 await assertFails(updateDoc(aliceRef,{userId:"bob"}));
 await assertFails(updateDoc(bobRef,{title:"Hacked"}));
 await assertFails(deleteDoc(bobRef));
 await assertFails(setDoc(doc(bob,"tasks","b"),task));
 await assertSucceeds(updateDoc(aliceRef,{description:"More",completed:true,updatedAt:2}));
 await assertFails(getDocs(collection(bob,"tasks")));
 expect((await assertSucceeds(getDocs(query(collection(alice,"tasks"),where("userId","==","alice"))))).size).toBe(1);
 await assertFails(setDoc(doc(alice,"_emailLimits","alice"),{count:0}));
 await assertSucceeds(deleteDoc(aliceRef));
});
