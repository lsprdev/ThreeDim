// Origem comum ao painel e aos três testes de escrita. Índices públicos começam em 1.
export const X=c=>(c-35)*17, Y=r=>(4-r)*16.7
export const centro=[X(25.5),Y(5),0], alvo=[1.44,0,7.78]
export const aberto=13.45, basePivo=24.5, nivelPino=14.8, eixoBobina=22.4
const mapa=Array.from({length:9},()=>Array(50).fill(0))
function carimbar(x,y,linhas){
  linhas.split('/').forEach((s,r)=>[...s].forEach((c,i)=>{
    if(c==='#')mapa[y+r-1][x+i-1]=1
  }))
}
carimbar(5,3,'.###./#..../#.###/#...#/.###.')
carimbar(11,3,'.###./#...#/#####/#...#/#...#')
carimbar(17,3,'#####/..#../..#../..#../..#..')
carimbar(23,3,'####/#.../###./#.../####')
carimbar(29,3,'.#./##./.#./.#./###')
carimbar(33,3,'###/#../###/#.#/###')
carimbar(40,2,'..#....../...#...../#...#..../#########/#...#..../...#...../..#......')
export const pixel=(c,r,digito=16)=>mapa[r-1][c-1]||Number(r===4&&c===(digito===18?35:digito===-1?36:0))

// Ponta de 1 mm a 4,45 mm do eixo. Coordenadas da aresta do entalhe, medidas no
// corte do STL a cada cinco graus. Após a saída da ponta o giro termina por inércia.
const curso=[-3.392,-2.767,-2.13,-1.635,-1.248,-.859,-.47,-.079,.324,.763,1.243,1.784,2.396,3.137,4.042,5.207,6.51,7.75,9.14]
export const inicio=curso[0], fim=curso.at(-1)
export function giro(dx) {
  if(dx<=inicio)return 0
  if(dx>=fim)return 1
  const i=curso.findIndex(v=>v>dx)
  return (i-1+(dx-curso[i-1])/(curso[i]-curso[i-1]))/(curso.length-1)
}
// A extremidade curta gira treze graus. A haste encosta na face lateral do braço.
export function conjunto(ponta,pulso){
  const ang=-.231*(1-pulso)
  const pivo=ponta+basePivo
  const pino=pivo+(3-Math.sin(ang)*nivelPino)/Math.cos(ang)
  const mola=pivo+eixoBobina+10.92
  return {ang,pivo,pino,mola,comprimento:pino+34.4-mola,
    gancho:[pivo-basePivo*Math.cos(ang)+9*Math.sin(ang),0,-aberto+basePivo*Math.sin(ang)+9*Math.cos(ang)]}
}
