import {it, vi, expect} from 'vitest'
import {renderToStaticMarkup as ssr} from 'react-dom/server'
import {readFileSync as read} from 'node:fs'
import routes from '@/lib/teaching/routes.json'
import videos from '@/lib/data/videoLessons.json'
import Chapter from '@/app/[locale]/content/[grade]/[subject]/[chapter]/page'
import Video from '@/app/[locale]/content/[grade]/[subject]/[chapter]/video/page'
import QA from '@/app/[locale]/content/[grade]/[subject]/[chapter]/qa/page'
import Practice from '@/app/[locale]/content/[grade]/[subject]/[chapter]/practice/page'
import {GET} from '@/app/api/teaching/[subject]/[chapter]/route'
const p=vi.hoisted(()=>({grade:'',subject:'',chapter:'',locale:'en'}))
vi.mock('next/navigation',()=>({notFound:()=>{throw Error("not found")},useParams:()=>p}))
vi.mock('next-intl',()=>({useLocale:()=>p.locale}))
vi.mock('@/i18n/routing',()=>({Link:'a'}))

it.each(Object.entries(routes))('check %s', async(route,name)=>{
 const [grade,subject,chapter]=route.split('/')
 const pack=JSON.parse(read('src/lib/teaching/packs/'+name+'.json','utf8'))
 const video=videos[route as keyof typeof videos]
 const base='/content/'+route
 for(const locale of ['en','hi']){
  Object.assign(p,{locale,grade,subject,chapter})
  const overview=ssr(<Chapter params={p}/>)
  for(const suffix of ['/qa','/video','/quiz','/test','/practice?view=board','/practice?view=worksheet','/practice?view=lesson','/practice?view=bank','/practice?view=revision','/practice?view=A'])if(!overview.includes('href="'+base+suffix+'"'))throw Error("missing "+suffix)
  const player=ssr(<Video params={p}/>)
  if(!player.includes('watch?v='+video.videoId)||!player.includes('/channel/'+video.channelId)||!player.includes('<details'))throw Error("video missing")
  const bank=ssr(<QA params={p}/>)
  if(!pack.questions.every((q: {question: string})=>bank.includes(ssr(<>{q.question}</>))))throw Error("missing qa")
  for(const view of ['board','revision','worksheet','A','B','C','bank','lesson']){
    const page=ssr(<Practice params={p} searchParams={{view}}/>)
    if(!page.includes(pack.source.url)) throw Error('missing NCERT '+view)
    if(view==='revision'&&!page.includes(name+'.svg'))throw Error('diagram')
    if(['A','B','C','worksheet'].includes(view)){
       const key=ssr(<Practice params={p} searchParams={{view,key:'1'}}/>)
       if(!page.includes('key=1')||!key.includes(locale==='en'?'Open student copy':'विद्यार्थी प्रति खोलें'))throw Error('worksheet toggle')
    }
  }
 }
 const api='http://localhost/api/teaching/'+subject+'/'+chapter+'?grade='+grade
 const params={subject,chapter}
 const result=await GET(new Request(api),{params})
 expect(result.status).toBe(200)
 expect(Buffer.from(await result.arrayBuffer()).readUInt32LE()).toBe(0x04034b50)
 const board=await GET(new Request(api+'&format=classroom'),{params})
 expect((await board.json()).lesson).toEqual(pack.lesson)
})

vi.mock("@/lib/librarySession", () => ({hasLibrarySession: async () => true}));
