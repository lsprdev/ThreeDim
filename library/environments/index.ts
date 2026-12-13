import { ocean } from './ocean.ts'
import { bedroom } from './bedroom.ts'
import { office } from './office.ts'
import { street } from './street.ts'
import { investigation } from './investigation.ts'
import type { Environment } from './kit.ts'

export const environments = { bedroom, office, street, investigation, ocean }
export type EnvironmentId = keyof typeof environments
export function createEnvironment(id: EnvironmentId): Environment {
  return environments[id]()
}
