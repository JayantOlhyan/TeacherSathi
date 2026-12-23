import { describe, it, expect, vi } from 'vitest'
import { NextRequest } from 'next/server'
import middleware from '@/middleware'
const state = vi.hoisted(()=>({user:null as null | {id:string, app_metadata:{role:string}}}))
vi.mock('@/lib/supabase/middleware',async(imp)=>({...await imp(),updateSession:async()=>({user:state.user,finish:(x:Response)=>x})}))
const run=(path:string)=>middleware(new NextRequest('https://teacher-sathi.online'+path))
describe.each(['','/hi'])('%s access',lang=>{
it('anonymous: public lessons, dashboard requires login',async()=>{
 state.user=null
 expect((await run(lang+'/dashboard')).headers.get('location')).toContain('/login?redirectTo=')
 expect((await run(lang+'/content/class-6/science/chapter-1')).status).toBe(200)
})
it('teacher: dashboard and materials allowed, admin denied',async()=>{
 state.user={id:'demo',app_metadata:{role:'TEACHER'}}
 expect((await run(lang+'/')).headers.get('location')).toContain('/dashboard')
 expect((await run(lang+'/dashboard')).status).toBe(200)
 expect((await run(lang+'/dashboard/admin')).headers.get('location')).toContain('/dashboard')
 expect((await run(lang+'/api/admin/operations')).status).toBe(403)
 for(const tail of ['/quiz','/qa','/practice?view=worksheet','/video','/practice?view=board'])expect((await run(lang+'/content/class-10/science/chapter-1'+tail)).status).toBe(200)
})
})
