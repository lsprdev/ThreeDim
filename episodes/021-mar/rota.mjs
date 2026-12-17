// Posições em pixels do infográfico. Esta costa fictícia é independente de cada missão.
export function fala(s){
  return s.replace('\n',' ').replace('2022','twenty twenty-two').replace('Kinetica-1','Kinetica One')
    .replace('CAS Space','Cass Space').replace('1st','first').replace('15','fifteen')
}
export function rota({partida,queda,deslocamento},k){
  const pt=([x,y])=>[x+k*deslocamento[0],y+k*deslocamento[1]]
  return [pt(partida),pt(queda)]
}
export function validar({missoes,arquivo,exemplo}){
  const [a,b]=missoes
  const [[x,y],[u,v]]=rota(exemplo,0),[[w,z],[l,r]]=rota(exemplo,1)
  if(![x,y,u,v,w,z,l,r,exemplo.raio].every(Number.isFinite)||exemplo.raio<=0||
      x>=u||u-x!==l-w||v-y!==r-z||r-v<=2*exemplo.raio)throw Error('Revisar as duas rotas')
  if(missoes.length!==2||Date.parse(b.data)-Date.parse(a.data)!==15*86400000||a.satelites!==3||b.satelites!==2||
      a.pontoIlustrativo[1]>=b.pontoIlustrativo[1])throw Error('Conferir os dois lançamentos')
  if(arquivo.length!==2||!arquivo.every(t=>t.dia.startsWith('2022-')&&
      t.credito&&t.licenca==='CC BY 4.0'&&t.url&&/^[0-9a-f]{64}$/.test(t.sha256)))
    throw Error('Conferir arquivos de 2022')
}
