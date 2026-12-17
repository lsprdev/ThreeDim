// Balanço de energia de uma carga fixa de água. Os dois cenários deixam o auxiliar desligado.
export function aquecimento({galoes,litrosPorGalao,kgPorLitro,joulesPorKgC,inicialF,alvoF,
  placas,wattsPorPlaca,aproveitamentoParcial}) {
  const massa = galoes * litrosPorGalao * kgPorLitro
  const porGrauF = massa * joulesPorKgC * 5/9
  const energia = (alvoF-inicialF)*porGrauF
  const potencia = placas*wattsPorPlaca
  if (!(energia>0 && potencia>0 && porGrauF>0 && aproveitamentoParcial>0 && aproveitamentoParcial<1))
    throw Error('Confira a meta, a potência e o aproveitamento.')
  const ideal = energia/potencia
  const primeiroGrau = porGrauF/potencia
  return {
    massa, energia, potencia, primeiroGrau, ideal,
    emUmaHora: inicialF+3600/primeiroGrau,
    parcial: ideal/aproveitamentoParcial,
    wattsUteis: potencia*aproveitamentoParcial,
  }
}

export function duracao(s) {
  const m = Math.round(s/60)
  return [Math.floor(m/60),m%60]
}

export function legivel(txt) {
  const le = {'50':'fifty','82':'eighty-two','4090s':'forty nineties','450':'four hundred fifty',
    '900':'nine hundred','8':'eight','89':'eighty-nine','2':'two','27':'twenty-seven','80':'eighty'}
  return txt.replaceAll('\n',' ').replace(/\b(?:4090s|\d+)\b/g,n=>le[n]??n)
}
