export const maxModelBytes = 96 * 1024 * 1024
// O Studio importa um arquivo autônomo. Nenhum endereço do modelo deve disparar uma requisição.
export function inspectModel(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (bytes.length > maxModelBytes) throw Error('O limite por modelo é de 96 MB.')
  if (
    bytes.length < 28 ||
    view.getUint32(0, true) !== 0x46546c67 ||
    view.getUint32(4, true) !== 2 ||
    view.getUint32(8, true) !== bytes.length ||
    view.getUint32(16, true) !== 0x4e4f534a
  )
    throw Error('Escolha um GLB 2.0 completo.')
  const size = view.getUint32(12, true)
  if (
    size > bytes.length - 28 ||
    size % 4 ||
    view.getUint32(24 + size, true) !== 0x004e4942 ||
    view.getUint32(20 + size, true) !== bytes.length - 28 - size
  )
    throw Error('Bloco binário do GLB inválido.')
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + size)), (key, value) => {
    if (key === 'uri') throw Error('Use um GLB com texturas e dados incorporados, sem links externos.')
    return value
  })
  if (
    json?.asset?.version !== '2.0' ||
    !json?.meshes?.length ||
    !json?.scenes?.length ||
    json?.buffers?.length !== 1 ||
    !(json.buffers[0].byteLength > 0 && json.buffers[0].byteLength <= bytes.length - 28 - size)
  )
    throw Error('O GLB precisa de uma cena com geometria.')
  if (json.extensionsRequired?.some((id: string) => /draco|meshopt|basisu/i.test(id)))
    throw Error('Exporte o modelo sem compressão Draco, Meshopt ou KTX2.')
}
