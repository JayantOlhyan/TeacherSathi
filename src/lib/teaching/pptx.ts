import { deflateRawSync } from 'node:zlib'

export type Lesson = {
  objective: string
  revision: string[]
  misconception: string
  activity: string
  example: string
  steps: string[]
  exit: string
  answer: string
}

// Fixed, ASCII package paths. Classic ZIP with raw DEFLATE and no data descriptors.
function zip(parts: Record<string, string>): Buffer {
  const files: Buffer[] = []
  const directory: Buffer[] = []
  let offset = 0
  for (const [path, xml] of Object.entries(parts)) {
    const name = Buffer.from(path)
    const source = Buffer.from('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + xml)
    const packed = deflateRawSync(source)
    let crc = 0xffffffff
    source.forEach(byte => {
      crc ^= byte
      for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
    })
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(8, 8)
    local.writeUInt16LE(33, 12) // 1980-01-01
    local.writeUInt32LE((~crc) >>> 0, 14)
    local.writeUInt32LE(packed.length, 18)
    local.writeUInt32LE(source.length, 22)
    local.writeUInt16LE(name.length, 26)
    const entry = Buffer.alloc(46)
    entry.writeUInt32LE(0x02014b50)
    entry.writeUInt16LE(20, 4)
    local.copy(entry, 6, 4, 30)
    entry.writeUInt32LE(offset, 42)
    files.push(local, name, packed)
    directory.push(entry, name)
    offset += local.length + name.length + packed.length
  }
  const central = Buffer.concat(directory)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50)
  end.writeUInt16LE(directory.length / 2, 8)
  end.writeUInt16LE(directory.length / 2, 10)
  end.writeUInt32LE(central.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...files, central, end])
}

const office = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const ns = `xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${office}"`
const rels = (...links: string[][]) =>
  `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${links.map(([type, target], i) =>
    `<Relationship Id="rId${i+1}" Type="${office}/${type}" Target="${target}"/>`).join('')}</Relationships>`
const tree = (shapes = '') =>
  `<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${shapes}</p:spTree>`
const fill = (color: string) => `<a:solidFill><a:srgbClr val="${color}"/></a:solidFill>`
const escapeXml = (s: string) => Array.from(s).filter(c => {
  const cp = c.codePointAt(0)!
  return (cp >= 32 && (cp < 0xd800 || cp > 0xdfff) && cp !== 0xfffe && cp !== 0xffff) || c === '\t'
}).join('').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Coordinates in points on a 960 × 540 canvas. All text remains editable.
function box(id: number, name: string, value: string, top: number, height: number,
  size: number, color: string, bold = false) {
  const paragraphs = value.split(/\r?\n/).map(line =>
    `<a:p><a:r><a:rPr lang="en-IN" sz="${size*100}" b="${bold ? 1 : 0}">${fill(color)}<a:latin typeface="Calibri"/></a:rPr><a:t>${escapeXml(line)}</a:t></a:r></a:p>`).join('')
  return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
    <p:spPr><a:xfrm><a:off x="762000" y="${top*12700}"/><a:ext cx="10668000" cy="${height*12700}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr>
    <p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="ctr"><a:normAutofit/></a:bodyPr><a:lstStyle/>${paragraphs}</p:txBody></p:sp>`
}

function theme() {
  const palette = {dk1:'122D39',lt1:'FFFFFF',dk2:'174B50',lt2:'F6F7F0',accent1:'007463',
    accent2:'E39A49',accent3:'386BA6',accent4:'9C4F4B',accent5:'644F87',accent6:'396848',hlink:'0057A3',folHlink:'634A80'}
  const colors = Object.entries(palette).map(([key, value]) =>
    `<a:${key}><a:srgbClr val="${value}"/></a:${key}>`).join('')
  const font = '<a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/>'
  const solid = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'
  return `<a:theme ${ns} name="Teacher Sathi"><a:themeElements><a:clrScheme name="Classroom">${colors}</a:clrScheme>
    <a:fontScheme name="Classroom"><a:majorFont>${font}</a:majorFont><a:minorFont>${font}</a:minorFont></a:fontScheme>
    <a:fmtScheme name="Classroom"><a:fillStyleLst>${solid.repeat(3)}</a:fillStyleLst>
    <a:lnStyleLst>${[6350,12700,19050].map(w => `<a:ln w="${w}">${solid}</a:ln>`).join('')}</a:lnStyleLst>
    <a:effectStyleLst>${'<a:effectStyle><a:effectLst/></a:effectStyle>'.repeat(3)}</a:effectStyleLst>
    <a:bgFillStyleLst>${solid.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`
}

export function lessonPptx(title: string, lesson: Lesson): Buffer {
  const pages: [string, string][] = [[title, lesson.objective]]
  function add(heading: string, body: string) {
    // Split long passages before rendering to preserve classroom reading size.
    let chunk = ''
    for (const word of body.trim().split(/\s+/)) {
      if (chunk && chunk.length + word.length > 240) {
        pages.push([heading, chunk])
        chunk = ''
      }
      chunk += (chunk ? ' ' : '') + word
    }
    if (chunk) pages.push([heading, chunk])
  }
  lesson.revision.forEach((text, i) => add(`Quick revision  ·  ${i+1}`, text))
  add('Worked example', lesson.example)
  lesson.steps.forEach((text, i) => add(`Step ${i+1} of ${lesson.steps.length}`, text))
  add('Common mistake', lesson.misconception)
  add('Class activity', lesson.activity)
  add('Exit question', lesson.exit)
  add('Exit answer', lesson.answer)

  const parts: Record<string, string> = {}
  const overrides: string[] = []
  function part(path: string, kind: string, xml: string) {
    parts['ppt/' + path] = xml
    const type = kind === 'theme' ? kind : 'presentationml.' + kind
    overrides.push(`<Override PartName="/ppt/${path}" ContentType="application/vnd.openxmlformats-officedocument.${type}+xml"/>`)
  }
  parts['_rels/.rels'] = rels(['officeDocument','ppt/presentation.xml'])
  parts['ppt/_rels/presentation.xml.rels'] = rels(['slideMaster','slideMasters/slideMaster1.xml'],
    ...pages.map((_, i) => ['slide', `slides/slide${i+1}.xml`]))
  part('presentation.xml', 'presentation.main', `<p:presentation ${ns}>
    <p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>
    <p:sldIdLst>${pages.map((_, i) => `<p:sldId id="${256+i}" r:id="rId${i+2}"/>`).join('')}</p:sldIdLst>
    <p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`)
  part('theme/theme1.xml', 'theme', theme())
  part('slideMasters/slideMaster1.xml', 'slideMaster', `<p:sldMaster ${ns}><p:cSld>${tree()}</p:cSld>
    <p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
    <p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`)
  parts['ppt/slideMasters/_rels/slideMaster1.xml.rels'] = rels(['slideLayout','../slideLayouts/slideLayout1.xml'], ['theme','../theme/theme1.xml'])
  part('slideLayouts/slideLayout1.xml', 'slideLayout', `<p:sldLayout ${ns} type="blank" preserve="1"><p:cSld name="Blank">${tree()}</p:cSld></p:sldLayout>`)
  parts['ppt/slideLayouts/_rels/slideLayout1.xml.rels'] = rels(['slideMaster','../slideMasters/slideMaster1.xml'])
  pages.forEach(([heading, body], i) => {
    const dark = i === 0 || i === pages.length - 1
    const ink = dark ? 'FFFFFF' : '122D39'
    const accent = dark ? '91E6CE' : '006858'
    const shapes = [
      box(2, 'Brand', 'TEACHER SATHI     /     CLASSROOM', 30, 28, 15, accent, true),
      box(3, 'Heading', heading, 76, 122, heading.length > 40 ? 35 : 44, ink, true),
      box(4, 'Lesson text', body, 205, 240, body.length > 155 ? 26 : 31, ink),
      box(5, 'Page', `${i+1}   /   ${pages.length}`, 475, 32, 15, accent, true)
    ].join('')
    part(`slides/slide${i+1}.xml`, 'slide', `<p:sld ${ns}><p:cSld><p:bg><p:bgPr>${fill(dark ? '122D39' : 'F6F7F0')}</p:bgPr></p:bg>${tree(shapes)}</p:cSld></p:sld>`)
    parts[`ppt/slides/_rels/slide${i+1}.xml.rels`] = rels(['slideLayout','../slideLayouts/slideLayout1.xml'])
  })
  parts['[Content_Types].xml'] = `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${overrides.join('')}</Types>`
  return zip(parts)
}
