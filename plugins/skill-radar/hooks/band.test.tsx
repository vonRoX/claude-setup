import { expect, mock, test } from 'claude-code/testing'

const BAND = { plugin: 'skill-radar', component: 'AbovePrompt', props: { hasSurvey: false } } as any

test('chips show real skills only, best first', async ($, on) => {
  on('prompt.submit', (_, e) => ({ text: e.text }) as any)
  on('session.messages', () => ({ value: [] }))
  on('command.list', () => ({
    value: [
      { name: 'a:alpha', description: 'x', source: 'plugin' },
      { name: 'beta', description: 'y', source: 'user' },
    ],
  }))
  on('model.complete', () => ({
    value: {
      isAnswered: true,
      text: '{"picks":[{"name":"beta","fit":1},{"name":"made-up","fit":3},{"name":"a:alpha","fit":9}]}',
      usage: { input_tokens: 1, output_tokens: 1 },
    },
  }) as any)
  on('ui.render', ($, e) => {
    const { Box } = $.ui.resolve(e)
    return <Box />
  })
  const clock = mock.clock(on)
  await $.prompt.submit({ text: 'design a widget' } as any)
  await clock.advance(10)

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    const buttons = await ui.findAll({ type: 'Button' })
    expect(buttons.length).toBe(2)
    expect(buttons[0]!.text).toMatch(/alpha/)
    await ui.unmount()
  }
})

test('a click keeps a draft that starts with a path; same short names stay apart', async ($, on) => {
  let filled = ''
  on('prompt.submit', (_, e) => ({ text: e.text }) as any)
  on('session.messages', () => ({ value: [] }))
  on('command.list', () => ({
    value: [
      { name: 'a:review', description: 'x', source: 'plugin' },
      { name: 'review', description: 'y', source: 'user' },
    ],
  }))
  on('model.complete', () => ({
    value: {
      isAnswered: true,
      text: '{"picks":[{"name":"a:review","fit":3},{"name":"review","fit":2}]}',
      usage: { input_tokens: 1, output_tokens: 1 },
    },
  }) as any)
  on('prompt.read', () => ({ value: { text: '/home/me/notes.md is wrong', cursor: 0 } }) as any)
  on('prompt.fill', (_, e) => {
    filled = e.text
    return { isFilled: true } as any
  })
  on('ui.render', ($, e) => {
    const { Box } = $.ui.resolve(e)
    return <Box />
  })
  const clock = mock.clock(on)
  await $.prompt.submit({ text: 'review this' } as any)
  await clock.advance(10)

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const buttons = await ui.findAll({ type: 'Button' })
  expect(buttons[0]!.text).toMatch(/a:review/)
  await ui.press({ key: 'review' })
  expect(filled).toBe('/review /home/me/notes.md is wrong')
  await ui.unmount()
})
