import {afterEach, it,expect,vi} from "vitest"
import {GET} from "@/app/api/health/ready/route"

const limit = vi.hoisted(()=>vi.fn())
vi.mock("@/lib/supabase/client",()=>({supabase:{from:()=>({select:()=>({limit})})}}))
afterEach(()=>vi.unstubAllEnvs())
it("requires database configuration",async()=>{
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL","")
  expect((await GET()).status).toBe(503)
})
it("reports READY only when the database query succeeds",async()=>{
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL","https://example.invalid")
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY","fixture")
  limit.mockResolvedValueOnce({error:null}).mockResolvedValueOnce({error:{message:"fixture"}})
  expect(await (await GET()).json()).toMatchObject({status:"READY",database:"CONNECTED"})
  expect((await GET()).status).toBe(503)
})

import {ruleResponse} from "@/lib/ruleResponse"
const selection = {grade:"Class 6", subject:"Mathematics", chapter:"Patterns in Mathematics"}
it("uses local materials and chooses a specific paper",()=>{
  const response = ruleResponse({...selection,prompt:"paper B and worksheet"})
  expect(response.generated).toBe(false)
  expect(response.links.map(l=>l.href)).toEqual(["/content/class-6/mathematics/chapter-1/practice?view=worksheet","/content/class-6/mathematics/chapter-1/practice?view=B"])
})
it("matches Hindi and rejects unsupported requests",()=>{
  expect(ruleResponse({...selection,prompt:"प्रश्नोत्तरी"}).links[0].href).toMatch(/chapter-1\/quiz$/)
  expect(ruleResponse({...selection,prompt:"weather"}).links).toEqual([])
  expect(ruleResponse({...selection,chapter:"../../",prompt:"quiz"}).links).toEqual([])
  expect(ruleResponse({...selection,subject:"Hindi",chapter:"1",prompt:"worksheet"}).links[0].href).toBe("/content/class-6/hindi/chapter-1/practice?view=worksheet")
  expect(ruleResponse({...selection,subject:"Hindi",chapter:"999",prompt:"worksheet"}).links).toEqual([])
})
