'use client'

import { examples } from './registry'

export function ExampleView({ name }: { name: string }) {
  const Example = examples[name]
  return Example ? <Example /> : null
}
