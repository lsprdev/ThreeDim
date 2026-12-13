import type { Item, Motion, Part } from './catalog.ts'
import cast from './elenco.json' with { type: 'json' }
import motions from './characters/acoes.json' with { type: 'json' }
import history from './turno-anteriores.json' with { type: 'json' }
import pieces from './turno.json' with { type: 'json' }

// Somente os arquivos exatos exportados no Blender recebem encaixes e ações.
const take: Motion = { id: 'sequencia', label: 'Sequência completa', first: 0, last: 360, fps: 24 }
const typing: Motion = { id: 'digitar', label: 'Digitar', first: 240, last: 360, fps: 24, loop: true }
const power: Motion = { id: 'ligar', label: 'Ligar computador', first: 154, last: 239, fps: 24 }
const profiles: Record<string, Pick<Part, 'actions' | 'mounts' | 'interior'>> = {
  investigador: {
    mounts: [
      { key: 'chapeu', node: 'Cabeça' },
      { key: 'lenco', node: 'Paletó' },
    ],
    actions: [
      { id: 'em-pe', label: 'Em pé', first: 119, last: 119, fps: 24 },
      {
        id: 'caminhar',
        label: 'Caminhar no lugar',
        first: 1,
        last: 25,
        fps: 24,
        loop: true,
        inPlace: 'Investigador',
      },
      { id: 'sentar', label: 'Sentar', first: 119, last: 154, fps: 24 },
      power,
      typing,
      { ...take, follow: 'Investigador' },
    ],
  },
  terminal: { actions: [power, { id: 'ligado', label: 'Ligado', first: 360, last: 360, fps: 24 }, take] },
  teclado: { actions: [typing, take] },
  sala: { interior: true, actions: [{ ...take, id: 'chuva', label: 'Chuva', loop: true }] },
}
const angles: Record<string, [number, number]> = {
  investigador: [142, 9],
  quadros: [-73, 10],
  cadeira: [141, 17],
  teclado: [-13, 57],
  documentos: [-5, 72],
  terminal: [19, 11],
  caneca: [-22, 29],
  chapeu: [36, 25],
}
// Câmeras em metros a partir do pivô local da peça, com Y para cima.
const closeups: Record<string, Part['closeup']> = {
  teclado: { label: 'Ler teclas', eye: [-0.036, 0.285, 0.182], target: [0.05, 0.069, 0], fov: 41 },
  terminal: { label: 'Ver controles', eye: [0.175, 0.17, 0.824], target: [0.122, 0.124, 0.403], fov: 43 },
  documentos: { label: 'Ler boletim', eye: [-0.063, 0.419, 0.108], target: [0, 0.076, -0.065], fov: 41 },
  quadros: { label: 'Examinar pistas', eye: [-0.98, 0.58, 0.452], target: [0, 0.585, -0.66], fov: 39 },
  caneca: { label: 'Ver esmalte', eye: [-0.082, 0.19, 0.174], target: [0, 0.093, 0], fov: 39 },
  luminaria: { label: 'Examinar molas', eye: [0.164, 0.47, 0.344], target: [-0.145, 0.437, 0], fov: 38 },
}
const expressions = [
  { id: 'auto', label: 'Automática' },
  { id: 'neutro', label: 'Neutro' },
  { id: 'foco', label: 'Concentração' },
  { id: 'duvida', label: 'Dúvida' },
  { id: 'surpresa', label: 'Surpresa' },
  { id: 'sorriso', label: 'Sorriso' },
]
const newExpressions = [
  ...expressions,
  { id: 'alegria', label: 'Alegria' },
  { id: 'tristeza', label: 'Tristeza' },
  { id: 'choro', label: 'Choro' },
  { id: 'raiva', label: 'Raiva' },
  { id: 'medo', label: 'Medo' },
  { id: 'cansaco', label: 'Cansaço' },
]
const adornment: Record<string, string> = {
  miguel: 'Distintivo de lapela',
  lara: 'Broche solar',
  ayumi: 'Broche de origami',
  davi: 'Insígnia alada',
  ines: 'Ramo esmaltado',
  raul: 'Relógio de bolso',
}
const supports = ['cadeira', 'mesa', 'terminal', 'teclado']
const classic = [
  { key: 'chapeu', node: 'Encaixe_do_chapéu' },
  { key: 'lenco', node: 'Paletó' },
]
function performance(key: string) {
  const mounts: NonNullable<Part['mounts']> = key === 'miguel' ? [...classic] : []
  mounts.push({ key: 'adereco', node: 'adereco_' + key, embedded: adornment[key] })
  if (['lara', 'ayumi', 'ines'].includes(key))
    mounts.push({ key: 'brincos', node: 'Brincos', embedded: 'Brincos' })
  if (['ayumi', 'raul'].includes(key)) mounts.push({ key: 'oculos', node: 'Óculos', embedded: 'Óculos' })
  return {
    actions: motions.map(m => (m.id === 'sequencia' ? { ...m, follow: 'Investigador' } : m)),
    expressions: newExpressions,
    mounts,
    supports,
    supportSet: 'turno',
  }
}
export function describePart(item: Item): Item {
  const person = cast.find(p => p.sha256 === item.sha256)
  if (person)
    return {
      ...item,
      version: 1,
      category: person.category,
      view: [156, 7],
      part: {
        set: 'elenco',
        setSize: cast.length,
        key: person.key,
        meshes: person.meshes,
        position: [0, 0, 0],
        ...performance(person.key),
      },
    }
  const prior = history.find(p => p.sha256 === item.sha256)
  const piece = pieces.find(p => p.sha256 === item.sha256 || p.key === prior?.key)
  if (!piece) return item
  const { key, category } = piece
  const { position, meshes } = prior ?? piece
  const version =
    prior?.version ?? 1 + Math.max(0, ...history.filter(p => p.key === key).map(p => p.version))
  const actor = key === 'investigador' && version >= 2
  return {
    ...item,
    category: prior ? 'Anteriores' : category,
    version,
    view: angles[key] ?? [25, 16],
    part: {
      set: 'turno',
      setSize: pieces.length,
      key: prior ? key + '-v' + version : key,
      position,
      meshes,
      closeup: prior ? undefined : closeups[key],
      ...profiles[key],
      ...(key === 'investigador' && prior ? { supportVersions: { lenco: 'lenco-v1' } } : {}),
      ...(actor
        ? prior
          ? {
              expressions,
              supports,
              mounts: classic,
              ...(version === 2
                ? {
                    supportVersions: {
                      lenco: 'lenco-v1',
                      mesa: 'mesa-v1',
                      terminal: 'terminal-v1',
                      teclado: 'teclado-v1',
                    },
                  }
                : {}),
            }
          : performance('miguel')
        : {}),
    },
  }
}

export function assemble(items: Item[], set: string) {
  const closeup = set === 'turno-digitacao'
  const byKey = new Map(
    items.filter(item => item.part?.set === 'turno').map(item => [item.part!.key, item]),
  )
  if ((!closeup && set !== 'turno') || !pieces.every(p => byKey.has(p.key)))
    throw Error('Conjunto incompleto. Importe as peças do escritório.')
  // A ordem no editor independe da ordem de importação dos GLBs.
  const ordered = pieces.map(p => byKey.get(p.key)!)
  const attached = new Set(ordered.flatMap(p => p.part!.mounts?.map(m => m.key) ?? []))
  const action = (p: Part) => {
    if (closeup && p.key === 'terminal') return 'ligado'
    if (closeup && (p.key === 'investigador' || p.key === 'teclado')) return 'digitar'
    return p.actions?.find(m => m.id === 'sequencia')?.id
  }
  const objects = ordered
    .filter(item => !attached.has(item.part!.key))
    .map(item => ({
      asset: item.id,
      position: [...item.part!.position],
      rotation: [0, 0, 0],
      scale: 1,
      action: action(item.part!),
    }))

  if (closeup)
    return {
      objects,
      seconds: 5,
      title: 'Turno da noite · Digitação',
      time: 'night' as const,
      camera: { eye: [-0.425, 1.017, -0.246], target: [-0.118, 0.87, -0.448], fov: 48 },
      endCamera: { eye: [-0.36, 0.994, -0.312], target: [-0.092, 0.868, -0.45], fov: 47 },
    }
  return {
    objects,
    seconds: 15,
    title: 'Turno da noite · Montagem',
    time: 'night' as const,
    camera: { eye: [1.62, 1.3, 0.46], target: [-1.66, 1.05, -0.28], fov: 48 },
    endCamera: { eye: [1.37, 1.33, 0.553], target: [0, 1.01, -0.25], fov: 54 },
  }
}
