import { v, fade } from '../../engine/animation/motion.ts'
import type { Vector3 } from 'three'

type Shot = {
  end: number
  name: string
  scene: 'desk' | 'object' | 'wheels' | 'screen' | 'diagram'
  eye: Vector3
  to: Vector3
  target: Vector3
  fov: number
  label?: string
  sentence: string
}
export const shots: Shot[] = [
  {
    end: 4,
    name: 'O protótipo',
    scene: 'object',
    eye: v(-0.192, 0.145, 0.216),
    to: v(-0.164, 0.147, 0.209),
    target: v(0, 0.029, 0),
    fov: 52,
    label: '1964',
    sentence: 'O primeiro mouse de computador era de madeira.',
  },
  {
    end: 9,
    name: 'A bancada',
    scene: 'desk',
    eye: v(-0.842, 1.245, 1.36),
    to: v(-0.744, 1.24, 1.343),
    target: v(-0.117, 0.939, 0.18),
    fov: 57,
    label: 'SRI  /  Califórnia',
    sentence: 'O desafio era apontar para um texto na tela.',
  },
  {
    end: 14,
    name: 'O botão',
    scene: 'object',
    eye: v(-0.085, 0.19, 0.131),
    to: v(-0.056, 0.145, 0.118),
    target: v(0.012, 0.046, 0.03),
    fov: 46,
    sentence: 'Bill English construiu o protótipo de Douglas Engelbart com um só botão.',
  },
  {
    end: 20,
    name: 'Sob a madeira',
    scene: 'wheels',
    eye: v(-0.142, 0.234, 0.196),
    to: v(0.025, 0.259, 0.165),
    target: v(0, 0.036, 0),
    fov: 50,
    sentence: 'Por baixo da madeira, duas rodas de metal ficavam em ângulo reto.',
  },
  {
    end: 25,
    name: 'Dois eixos',
    scene: 'wheels',
    eye: v(0.128, 0.21, 0.079),
    to: v(0.136, 0.172, -0.05),
    target: v(0, 0.047, 0),
    fov: 58,
    label: 'X  /  Y',
    sentence: 'Uma media o deslocamento lateral. A outra, o movimento para a frente e para trás.',
  },
  {
    end: 30,
    name: 'O gesto',
    scene: 'desk',
    eye: v(-0.584, 0.922, 0.66),
    to: v(-0.569, 0.913, 0.582),
    target: v(-0.313, 0.793, 0.457),
    fov: 66,
    sentence: 'Ao arrastar a caixa sobre a mesa, a mão fazia as rodas girarem.',
  },
  {
    end: 35,
    name: 'Na tela',
    scene: 'screen',
    eye: v(0.051, 1.122, 0.15),
    to: v(0.08, 1.091, 0.212),
    target: v(0.18, 1.052, 0.768),
    fov: 60,
    sentence: 'Os dois movimentos combinados definiam a posição de um marcador na tela.',
  },
  {
    end: 40,
    name: 'O clique',
    scene: 'desk',
    eye: v(-0.232, 0.98, 0.655),
    to: v(-0.199, 0.972, 0.661),
    target: v(-0.292, 0.806, 0.498),
    fov: 51,
    sentence: 'Um movimento para apontar. Um clique para selecionar.',
  },
  {
    end: 45,
    name: 'A demonstração',
    scene: 'diagram',
    eye: v(-0.149, 0.275, 0.242),
    to: v(-0.042, 0.356, 0.142),
    target: v(0, 0.02, 0),
    fov: 49,
    label: '1968   /   Ilustração',
    sentence: 'Na demonstração de 1968, a nova versão já tinha três botões.',
  },
]
export function shotAt(time: number) {
  const t = Math.min(44.999, Math.max(0, time))
  const index = shots.findIndex(s => s.end > t)
  const start = shots[index - 1]?.end ?? 0
  const shot = shots[index]
  const u = (t - start) / (shot.end - start)
  const local = t - start
  return { ...shot, index, u, local, position: shot.eye.clone().lerp(shot.to, fade(u, 0, 1)) }
}
