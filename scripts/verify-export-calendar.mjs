// Node >=22.12 with --experimental-strip-types. No server, worker or email.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { nextRun } from '../app/(app)/modules/export-planifie/schedule.ts'

const cases = JSON.parse(readFileSync(new URL('../docs/export-planifie/cases.json', import.meta.url)))
assert.equal(cases.length, 22)
const hours = ['06:30', '07:00', '08:00', '12:00', '18:00']
const zones = ['Europe/Paris', 'America/New_York', 'UTC']
const observations = []
for (const zone of zones) {
  process.env.TZ = zone
  for (const [choice, local, expectedDate] of cases) {
    // The original simulator called the weekday-only choice "daily".
    const frequency = choice === 'daily' ? 'weekdays' : choice
    const base = new Date(local)
    for (const hour of hours) {
      // Preserve same-day before/equal/after relation for each offered time.
      const clock = new Date(local.slice(0, 10) + 'T' + hour)
      if (base.getHours() < 8) clock.setMinutes(clock.getMinutes() - 1)
      if (base.getHours() > 8 || (base.getHours() === 8 && base.getMinutes())) clock.setMinutes(clock.getMinutes() + 1)
      const now = hour === '08:00' ? base : clock
      const old = now.getTime()
      const next = nextRun(now, frequency, hour)
      assert.equal(now.getTime(), old)
      assert.ok(next > now)
      assert.equal(next.getTime(), new Date(expectedDate + 'T' + hour).getTime())
      observations.push({ zone, frequency, hour, after: old / 1000, due: next.getTime() / 1000 })
    }
  }
}
assert.equal(nextRun(new Date(NaN), 'weekly', '12:00'), null)
assert.equal(nextRun(new Date(), 'other', '12:00'), null)
for (const invalid of ['24:00', '10:60', '', '07:00Z']) assert.equal(nextRun(new Date(), 'weekly', invalid), null)
console.log(JSON.stringify(observations))
