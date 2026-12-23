import {it,expect} from "vitest"
import {restore,steps} from "@/app/[locale]/dashboard/tour"
const read=(value:string|null)=>restore(value,["a","b"],"a")
it("starts a first visit at welcome",()=>{
  expect(read(null)).toEqual({step:0,paused:false,completed:false,path:"a"})
})
it("recovers from invalid storage and retired chapters",()=>{
  expect(read("{").step).toBe(0)
  expect(read('{"step":7}').step).toBe(0)
  expect(read('{"step":2,"path":"retired"}').path).toBe("a")
})
it("restores paused and completed states separately",()=>{
  for(const p of [{step:4,paused:true,completed:false,path:"b"},{step:6,paused:false,completed:true,path:"b"},{step:0,paused:false,completed:false,path:"b"}])
    expect(read(JSON.stringify(p))).toEqual(p)
})
it("covers all seven steps in both languages",()=>{
  expect(steps).toHaveLength(7)
  for(const row of steps)expect(row.every(Boolean)).toBe(true)
})
