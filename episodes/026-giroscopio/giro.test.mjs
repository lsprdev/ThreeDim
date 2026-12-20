import test from 'node:test'
import assert from 'node:assert/strict'
import {leitura,ida,replay,volta,disco,voo,oscilacao,vibrar,dentes,referencia,centro,periodo,folga,limiteY} from './giro.mjs'
const perto=(a,b,eps=1e-7)=>assert(Math.abs(a-b)<eps,a+' ≠ '+b)

test('a curva de velocidade integra exatamente o giro e para em duas inclinações',()=>{
  for(const trecho of [ida,replay,volta]){
    const [a,b,x,y]=trecho
    let integral=0
    for(let i=0;i<=1000;i++){
      const t=a+(b-a)*i/1000, v=leitura(t,trecho).velocidade
      integral+=v*(i===0||i===1000?1:i%2?4:2)
      if(i>0&&i<1000){
        assert(v*(y-x)>0)
        perto((leitura(t+.00001,trecho).angulo-leitura(t-.00001,trecho).angulo)/.00002,v,1e-6)
      }
    }
    perto(integral*(b-a)/3000,y-x)
    perto(leitura(b+1,trecho).angulo,y)
    perto(leitura(b+1,trecho).velocidade,0)
  }
  assert.equal(leitura(3,ida).angulo,90)
  assert.equal(leitura(60,volta).angulo,45)
})

test('a câmera que gira com o disco recupera o mesmo lançamento no mundo',()=>{
  for(let t=0;t<=voo;t+=.01){
    const a=disco(t),b=disco(t,true),c=Math.cos(b.camera),s=Math.sin(b.camera)
    perto(a.y,0)
    perto(b.mesa,0)
    perto(a.x,c*b.x-s*b.y)
    perto(a.y,s*b.x+c*b.y)
    perto(a.mesa,b.camera)
    if(t>.1)assert(b.y<0)
  }
  assert.deepEqual(disco(voo,true),disco(voo+2,true))
  assert(Math.hypot(disco(voo).x,disco(voo).y)+10<66)
})

test('o sinal se inverte a cada meia vibração e ao virar o aparelho de volta',()=>{
  const r=vibrar(centro,1), l=vibrar(centro+periodo/2,1), v=vibrar(centro,-1)
  perto(r.x,0)
  perto(l.x,0)
  perto(r.y,-limiteY)
  perto(l.y,v.y)
  perto(r.qa,l.qb)
  assert(r.qa<r.qb&&v.qa>v.qb)
  perto(oscilacao(0,.8).y,2*oscilacao(0,.4).y)
  for(let i=0;i<=600;i++){
    const fase=i*.1, giro=Math.sin(fase/2)
    const p=oscilacao(fase,giro),q=oscilacao(fase,0)
    perto(p.a+p.b,2*folga)
    perto(p.a*p.qa,folga)
    perto(p.b*p.qb,folga)
    assert(Math.min(p.a,p.b)>=folga-limiteY-1e-6)
    assert(Math.abs(p.x)<17.05)
    perto(q.x,p.x)
    perto(q.y,0)
    perto(q.qa,q.qb)
  }
  perto(referencia(30).angulo,0)
  perto(referencia(46).angulo,90)
  perto(referencia(46).ganho,0)
})

test('cotas, inversão e passagem pelo centro acompanham a fala',()=>{
  for(let f=1078;f<1166;f++){
    const p=vibrar(f/30,1)
    assert(f<1122?p.vx>=-1e-6:p.vx<=1e-6)
  }
  assert(dentes(41.65).a<dentes(40.38).a)
  assert(dentes(41.65).b>dentes(40.38).b)
  const [lento,rapido,voltar]=[46.8,49.1,51.68].map(dentes)
  for(const q of [lento,rapido,voltar]){
    perto(q.x,0)
    perto(q.vx,1)
  }
  assert(rapido.y<lento.y&&lento.y<0&&voltar.y>0)
  assert(rapido.qb>lento.qb&&voltar.qa>voltar.qb)
  perto(dentes(53.6).y,0)
})
