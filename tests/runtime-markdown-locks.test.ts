import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

type Pin = { version: string; integrity: string }

function pins(path: string): Record<string, Pin> {
  return JSON.parse(readFileSync(path, 'utf8')).packages
}

// The Python frontend imports Core via a file link. Markdown may resolve
// through the root install or the standalone Core install in the module ZIP.
const root = pins('package-lock.json')
const core = pins('packages/core/package-lock.json')

it.each(['@ungap/structured-clone', 'property-information'])(
  'uses the same %s tarball in the two embedded Markdown builds',
  name => {
    const key = 'node_modules/' + name
    expect(core[key]?.integrity).toMatch(/^sha512-/)
    expect(root[key]).toMatchObject({
      version: core[key].version,
      integrity: core[key].integrity,
    })
  },
)
