import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { dispose } from '../../engine/shapes.ts'
import type { Item } from '../catalog.ts'
import { createEnvironment, environments } from './index.ts'

test('O catálogo separa os ambientes das maquetes originais', () => {
  const items: Item[] = JSON.parse(readFileSync(new URL('../catalog.json', import.meta.url), 'utf8'))
  const rooms = items.filter(item => item.environment)
  assert.deepEqual(rooms.map(item => item.id).sort(), Object.keys(environments).sort())
  assert.deepEqual(rooms.map(item => item.environment).sort(), [
    'Corporativo',
    'Investigativo',
    'Marítimo',
    'Residencial',
    'Urbano',
  ])
  assert.ok(rooms.every(item => item.category === 'Ambientes' && item.metersPerUnit === 1 && !item.model))
})
for (const [id, build] of Object.entries(environments)) {
  test(id + ' tem três vistas, contatos na geometria e piso no caminho de circulação', () => {
    const { scene, views, cameraBounds, contacts, path, lighting } = build()
    scene.updateMatrixWorld()
    const meshes: T.Mesh[] = []
    scene.traverse(o => {
      if (o instanceof T.Mesh) meshes.push(o)
    })
    assert.equal(views.length, 3)
    assert.ok(Object.keys(contacts).length >= 3)
    const ray = new T.Raycaster()
    for (const { eye, target, fov, portrait } of views) {
      assert.ok(fov > 10 && portrait >= fov && portrait < 90)
      assert.ok(cameraBounds.containsPoint(eye))
      assert.ok(eye.distanceTo(target) > 0.5)
      ray.set(eye, target.clone().sub(eye).normalize())
      assert.ok(ray.intersectObjects(meshes, false)[0]?.distance > 0.45)
    }
    for (const [name, point] of Object.entries(contacts)) {
      // Amostra local em seis direções para incluir superfícies verticais e puxadores.
      const touch = [0, 1, 2].some(axis =>
        [-1, 1].some(sign => {
          const direction = new T.Vector3().setComponent(axis, sign)
          ray.set(point.clone().addScaledVector(direction, -0.08), direction)
          return ray.intersectObjects(meshes, false).some(hit => hit.point.distanceTo(point) < 0.022)
        }),
      )
      assert.ok(touch, id + ' / ' + name)
    }
    for (let i = 0; i <= 16; i++) {
      const point = path[0].clone().lerp(path[1], i / 16)
      ray.set(point.clone().add(new T.Vector3(0, 1.76, 0)), new T.Vector3(0, -1, 0))
      const floor = ray.intersectObjects(meshes, false)[0]
      assert.ok(
        floor && Math.abs(floor.point.y - point.y) < 0.005,
        'Piso interrompido em ' + point.toArray(),
      )
    }
    for (const index of [2, 1, 0]) lighting(index)
    dispose(scene)
  })
}
test('Instâncias do mesmo ambiente não compartilham estado nem recursos descartáveis', () => {
  const a = createEnvironment('bedroom'),
    b = createEnvironment('bedroom')
  a.views[0].target.x = 90
  a.contacts.Cama.y = -1
  assert.notEqual(a.views[0].target.x, b.views[0].target.x)
  assert.notEqual(a.contacts.Cama.y, b.contacts.Cama.y)
  const material = (scene: T.Scene) => (scene.children.find(o => o instanceof T.Mesh) as T.Mesh).material
  assert.notEqual(material(a.scene), material(b.scene))
  dispose(a.scene)
  dispose(b.scene)
})

test('Variações de atmosfera preservam malhas, apoios e circulação dos cinco ambientes', () => {
  for (const create of Object.values(environments)) {
    const room = create()
    const meshes = () => {
      const ids: string[] = []
      room.scene.traverse(o => {
        if (o instanceof T.Mesh) ids.push(o.geometry.uuid)
      })
      return ids
    }
    const before = meshes(),
      data = JSON.stringify([room.contacts, room.path])
    for (const time of ['night', 'dusk', 'day'] as const)
      for (const weather of ['clear', 'mist', 'rain'] as const)
        for (const decor of ['original', 'cool', 'warm'] as const) {
          room.style({ time, weather, decor })
          room.animate(0.8)
          assert.deepEqual(meshes(), before)
          assert.equal(JSON.stringify([room.contacts, room.path]), data)
          const rain = room.scene.getObjectByProperty('type', 'LineSegments')
          assert.equal(rain?.visible, weather === 'rain')
        }
    dispose(room.scene)
  }
})
test('Convés e amurada acompanham a inclinação em todos os enquadramentos de revisão', () => {
  const sea = createEnvironment('ocean')
  const anchor = sea.anchor!
  for (let i = 0; i <= 110; i++) {
    sea.animate(i * 0.5)
    const p = anchor.localToWorld(sea.contacts.Convés.clone())
    const q = anchor.localToWorld(sea.contacts.Amurada.clone())
    assert.ok(Math.abs(q.distanceTo(p) - sea.contacts.Convés.distanceTo(sea.contacts.Amurada)) < 1e-6)
    assert.ok(Math.abs(anchor.rotation.z) < 0.08 && Math.abs(anchor.rotation.x) < 0.15)
  }
  dispose(sea.scene)
})
