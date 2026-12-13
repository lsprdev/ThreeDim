import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import * as T from 'three'
import { dispose } from '../engine/shapes.ts'
import type { Item } from '../library/catalog.ts'
import { inspectModel, maxModelBytes } from './glb.ts'

// Confere a geometria e produz a miniatura antes de gravar o arquivo na biblioteca.
export async function thumbnail(file: File) {
  if (file.size > maxModelBytes) throw Error('O limite é de 96 MB por GLB.')
  const data = await file.arrayBuffer()
  inspectModel(new Uint8Array(data))
  const loader = new GLTFLoader()
  const model = (await loader.parseAsync(data, '')).scene
  const renderer = new T.WebGLRenderer({ antialias: true })
  try {
    renderer.setSize(288, 216)
    const world = new T.Scene(),
      cam = new T.PerspectiveCamera(36, 4 / 3, 0.01, 10)
    world.background = new T.Color('#23242a')
    const bounds = new T.Box3().setFromObject(model, true),
      length = bounds.getSize(new T.Vector3()).length()
    if (bounds.isEmpty() || !Number.isFinite(length) || length === 0)
      throw Error('O modelo não contém uma malha visível.')
    const frame = new T.Group()
    frame.add(model)
    frame.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-1 / length)
    frame.scale.setScalar(1 / length)
    const sun = new T.DirectionalLight(0xfff2da, 3.4),
      edge = new T.DirectionalLight(0xa4caff, 2.6)
    sun.position.set(3, 5, 4)
    edge.position.set(-1, 2, -3)
    world.add(frame, new T.HemisphereLight(0xffffff, 0x9999aa, 2), sun, edge)
    cam.position.set(0.67, 0.48, 1.38)
    cam.lookAt(0, 0, 0)
    renderer.render(world, cam)
    return await new Promise<Blob>((ok, fail) =>
      renderer.domElement.toBlob(
        blob => (blob ? ok(blob) : fail(Error('Erro na miniatura.'))),
        'image/jpeg',
        0.87,
      ),
    )
  } finally {
    dispose(model)
    renderer.dispose()
    renderer.forceContextLoss()
  }
}

export function importer(onAdded: (item: Item, reused: boolean) => void) {
  const dialog = document.createElement('dialog')
  dialog.className = 'importer'
  dialog.setAttribute('aria-label', 'Importar modelo 3D')
  dialog.innerHTML = `<form>
 <h2>Importar modelo 3D</h2>
 <p>GLB 2.0 com texturas incorporadas, até 96 MB. O arquivo fica neste Mac.</p>
 <label>Arquivo<input type="file" accept=".glb" required name="model"/></label>
 <label>Nome no acervo<input name="name" maxlength="80" required/></label>
 <label>Origem<input name="origin" maxlength="180" placeholder="Autor, loja ou produção própria" required/></label>
 <label>Direitos de uso<input name="license" maxlength="240" placeholder="Licença ou restrições" value="A conferir" required/></label>
 <output role="status"></output>
 <div><button type="button" class="soft">Cancelar</button><button type="submit" class="cta">Importar</button></div></form>`
  document.body.append(dialog)
  const form = dialog.querySelector('form')!,
    picker = form.querySelector<HTMLInputElement>('input[type=file]')!
  const title = form.querySelector<HTMLInputElement>('input[name=name]')!,
    response = form.querySelector('output')!
  const cancel = form.querySelector('button')!,
    submit = form.querySelector<HTMLButtonElement>('button[type=submit]')!
  picker.onchange = () => {
    title.value = picker.files?.[0]?.name.replace(/\.glb$/i, '').slice(0, 80) ?? ''
    response.textContent = ''
  }
  cancel.onclick = () => dialog.close()
  dialog.oncancel = e => {
    if (submit.disabled) e.preventDefault()
  }
  form.onsubmit = async e => {
    e.preventDefault()
    const data = new FormData(form)
    submit.disabled = cancel.disabled = true
    response.textContent = 'Conferindo o modelo…'
    try {
      const thumb = await thumbnail(picker.files![0])
      data.set('thumb', thumb, 'capa.jpg')
      const result = await fetch('/api/modelos', {
        method: 'POST',
        headers: { 'X-ThreeDim': 'studio' },
        body: data,
      })
      const json = await result.json()
      if (!result.ok) throw Error(json.error)
      dialog.close()
      onAdded(json.item, json.reused)
    } catch (error) {
      response.textContent = error instanceof Error ? error.message : 'Não foi possível carregar o modelo.'
    } finally {
      submit.disabled = cancel.disabled = false
    }
  }
  return () => {
    form.reset()
    response.textContent = ''
    dialog.showModal()
  }
}
