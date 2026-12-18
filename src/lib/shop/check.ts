// The check prompt: Claude reads the frames against the order's open questions and answers
// only what the frames clearly show, the way a delivery photo is checked.
import { generateText, Output } from 'ai'
import { z } from 'zod'
import type { CheckItem } from './types'

const MODEL = 'anthropic/claude-sonnet-5.5'

const Result = z.object({
  answers: z.array(
    z.object({
      id: z.number().describe('the question id'),
      verdict: z
        .enum(['ok', 'flag', 'cant_tell'])
        .describe('ok = answered and fine; flag = answered and something is wrong or a stop rule applies; cant_tell = a frame is aimed at this but it cannot be read'),
      answer: z.string().describe('one short plain sentence: what the frame shows'),
      reading: z.string().nullable().describe('the value read, with its unit (VIN, miles, volts, mA, inches), or null'),
      frame: z.number().describe('index of the frame that shows it, from 0'),
    }),
  ),
})

export type CheckAnswer = z.infer<typeof Result>['answers'][number]

export async function checkFrames(frames: { data: Uint8Array; mediaType: string }[], open: CheckItem[], context: string) {
  const list = open
    .map((q) => `- id ${q.id} (step ${q.step}): ${q.text}${q.stop_rule ? ` [stop rule: ${q.stop_rule}]` : ''}`)
    .join('\n')
  const { output } = await generateText({
    model: MODEL,
    output: Output.object({ schema: Result }),
    system:
      'You check car audio install work at a shop from camera frames. You are given open checklist questions for one car. ' +
      'Answer a question only if a frame clearly shows the thing it asks about. Skip every question the frames do not show: ' +
      'do not guess, and do not answer from what is likely. Read numbers exactly as shown. ' +
      'Use flag when the answer is a problem (damage, a warning light, a mismatch, a reading past a stop rule). ' +
      'Use cant_tell only when a frame is clearly aimed at that exact item but is too blurred, dark or cropped to read. ' +
      'A frame showing a different view or part of the car than a question asks about does not answer it: skip that question.',
    messages: [
      {
        role: 'user',
        content: [
          ...frames.flatMap((f, i) => [
            { type: 'text' as const, text: `Frame ${i}:` },
            { type: 'file' as const, mediaType: f.mediaType, data: f.data },
          ]),
          { type: 'text' as const, text: `${context}\nOpen questions:\n${list}` },
        ],
      },
    ],
  })
  const ids = new Set(open.map((q) => q.id))
  return (output?.answers ?? []).filter((a) => ids.has(a.id) && a.frame >= 0 && a.frame < frames.length)
}
