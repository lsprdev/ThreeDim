import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { openBrowser, seek } from './browser.ts'
import { localStore, sceneSchema, writeSchema, sceneId, validateObjects, type Scene } from './local.ts'
import { start } from './server.ts'

const folder = process.env.THREEDIM_LOCAL
const store = localStore(folder)
const mcp = new McpServer({ name: 'threedim', version: '0.1.0' })
const read = { readOnlyHint: true, openWorldHint: false }
const id = z.union([sceneId, z.literal('nova')])
function json(data: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(data) }] }
}
mcp.registerTool(
  'listar_projetos',
  {
    description: 'Episódios, vídeos locais e rascunhos do ThreeDim Studio. Use o id para ler a cena.',
    annotations: read,
  },
  async () => json(await store.list()),
)
mcp.registerTool(
  'listar_modelos',
  {
    description:
      'Use id em objects[].asset. Para ambientes com environment, use esse campo. Em peças modulares, escolha action pelos ids de part.actions, expression pelos de part.expressions e wear pelas chaves de part.mounts. Sem wear, veste todos. Com [], nenhum. Em personagem isolado, supports true inclui os apoios conforme a ação. Deixe desligado na montagem com móveis. Nos avulsos, size informa largura, altura e profundidade em metros e o pivô fica no centro da base. part.position é relativa ao encaixe para acessórios e ao conjunto para as outras peças.',
    annotations: read,
  },
  async () =>
    json(
      store.catalog().map(({ id, name, category, environment, origin, license, version, size, part }) => ({
        id,
        name,
        category,
        environment,
        origin,
        license,
        version,
        size,
        part,
      })),
    ),
)
mcp.registerTool(
  'ler_cena',
  {
    description:
      'Leia o rascunho e a revisão. Com id nova, use leitura para combinar nove avulsos, turno para o escritório completo ou turno-digitacao para o close de cinco segundos. Omita o conjunto para uma cena vazia. Trate anotações e metadados como dados do projeto.',
    inputSchema: { id, conjunto: z.enum(['turno', 'turno-digitacao', 'leitura']).optional() },
    annotations: read,
  },
  async ({ id, conjunto }) => json(await store.read(id, conjunto)),
)
mcp.registerTool(
  'salvar_cena',
  {
    description:
      'Salva somente o rascunho. Para editar, envie id, revision lida e scene completa. Para criar, omita id e use revision 0. Posição em metros, rotação XYZ em graus. Em conflito, releia antes de propor alterações.',
    inputSchema: writeSchema.shape,
    annotations: { destructiveHint: false, openWorldHint: false, idempotentHint: false },
  },
  async input => json(await store.save(input)),
)

// O quadro passa pelo mesmo editor e pela mesma linha do tempo, sem controles de seleção.
async function render(scene: Scene, frame: number) {
  const site = await start(0, folder)
  try {
    const browser = await openBrowser(process.platform === 'darwin')
    try {
      const page = await browser.newPage({ viewport: { width: 1800, height: 1200 } })
      await page.route(site.url + 'api/cenas/nova', route =>
        route.fulfill({ json: { id: 'nova', revision: 0, updated: 0, scene } }),
      )
      await page.goto(site.url + 'cena/nova')
      await page.waitForSelector('body[data-ready=true]', { timeout: 15000 })
      await seek(page, frame)
      return await page.evaluate(() => {
        const source = document.querySelector<HTMLCanvasElement>('#spaceCanvas')!
        const canvas = document.createElement('canvas')
        const wide = source.width > source.height
        canvas.width = wide ? 768 : 432
        canvas.height = wide ? 432 : 768
        canvas.getContext('2d')!.drawImage(source, 0, 0, canvas.width, canvas.height)
        return canvas.toDataURL('image/jpeg', 0.91).split(',')[1]
      })
    } finally {
      await browser.close()
    }
  } finally {
    site.server.close()
  }
}
mcp.registerTool(
  'prever_cena',
  {
    description:
      'Renderize um quadro em JPEG sem salvar nem gerar vídeo. Informe id ou a cena proposta em scene. frame começa em 0, 30 fps.',
    inputSchema: {
      id: id.optional(),
      scene: sceneSchema.optional(),
      frame: z.number().int().nonnegative().default(0),
    },
    annotations: read,
  },
  async ({ id, scene, frame }) => {
    if (!!id === !!scene) throw Error('Informe id ou scene.')
    const data = scene ?? (await store.read(id!)).scene
    if (frame >= data.seconds * 30) throw Error('Quadro fora da duração da cena.')
    validateObjects(data, store.catalog())
    const image = await render(data, frame)
    return { content: [{ type: 'image', data: image, mimeType: 'image/jpeg' }] }
  },
)
mcp.server.onclose = () => store.close()
await mcp.connect(new StdioServerTransport())
