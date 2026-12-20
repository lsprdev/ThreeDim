// O ângulo vem da coreografia. A leitura em °/s é a sua derivada exata.
// Eixos locais da tela: +X à direita, +Y acima, +Z em direção a quem olha.
const {sin,cos,PI}=Math
const unit=x=>Math.max(0,Math.min(1,x))
export const rad=PI/180
export const ida=[-.24,1.28,0,90], replay=[4.86,6.48,0,90], volta=[49.97,53.5,90,45]
export function leitura(t,[a,b,x,y]=ida){
  const u=unit((t-a)/(b-a))
  return {angulo:x+(y-x)*u*u*(3-2*u),velocidade:(y-x)*6*u*(1-u)/(b-a)}
}

// Uma única trajetória para as duas câmeras. A orientação da mesa é dada
// no instante da exposição. O rastro na vista móvel usa o instante de cada ponto.
export const voo=1.8, disparo=16.28, segundo=20.46
export function disco(tempo,movel=false){
  const p=unit(tempo/voo), r=55.48*p
  const mesa=Math.min(tempo,voo)*1.26/voo, camera=movel?mesa:0
  return {x:r*cos(camera),y:-r*sin(camera),mesa:mesa-camera,camera}
}

// Escala de desenho do chip em mm ampliados. A excitação é aproximadamente
// harmônica. Na mesma fase, a resposta elástica acompanha −2 Ω × v.
// Os níveis relativos usam a capacitância de faces paralelas à mesma tensão.
export const centro=36+2/3, periodo=44/15, cursoX=8.4, limiteY=3.6, folga=6
export function oscilacao(fase,giro){
  const vx=cos(fase),x=cursoX*sin(fase)
  const y=-limiteY*giro*vx
  const a=folga-y,b=folga+y
  return {x,y,vx,giro,a,b,qa:folga/a,qb:folga/b}
}
export function vibrar(t,ganho){
  const fase=(t-centro)*2*PI/periodo
  return oscilacao(fase,ganho)
}

// O macro acompanha a primeira aproximação com mais tempo de tela.
// As duas amostras seguintes isolam o mesmo ponto da passagem para a direita.
export function dentes(t){
  if(t<45.9){
    const inicio=centro+periodo*1.25
    const passo=t<inicio?t:t<41.94?inicio+(t-inicio)*.52:
      t-.48*(41.94-inicio)*(1-unit((t-41.94)/2))
    return vibrar(passo,referencia(t).ganho)
  }
  const suave=u=>unit(u)**2*(3-2*unit(u))
  const pico=1.5*(volta[2]-volta[3])/(volta[1]-volta[0])
  const v=t>=49.9?leitura(t,volta).velocidade/pico:
    (.32+.67*suave((t-47.5)/1.09))*(1-suave((t-49.6)/.3))
  return oscilacao(0,v)
}

// Giro para a explicação no referencial do chip. Atinge 90° no fim do macro.
// A velocidade sobe linearmente durante o primeiro e cai no último meio segundo.
export function referencia(t){
  const a=30.27, b=45.9, r=.5, u=Math.max(0,Math.min(t-a,b-a))
  const area=u<r?u*u/(2*r):u>b-a-r?b-a-r-(b-a-u)**2/(2*r):u-r/2
  const taxa=Math.min(unit(u/r),unit((b-t)/r))
  return {angulo:90*area/(b-a-r), ganho:taxa*.96}
}
