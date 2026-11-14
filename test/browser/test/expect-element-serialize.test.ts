import { beforeEach, expect, test, vi } from 'vitest'
import { page, utils } from 'vitest/browser'

beforeEach(() => {
  document.body.innerHTML = ''
})

// webdriverio throws from serialize() when nothing matches yet, and the default
// trace view calls it before polling starts
test('expect.element keeps polling when serialize throws before the element exists', async () => {
  const locator = page.getByRole('button', { name: 'Hello' })
  const serialize = locator.serialize.bind(locator)
  const serializeSpy = vi.spyOn(locator, 'serialize').mockImplementation(() => {
    if (locator.elements().length === 0) {
      throw utils.getElementError(locator, document.body)
    }
    return serialize()
  })

  setTimeout(() => {
    const button = document.createElement('button')
    button.textContent = 'Hello'
    document.body.append(button)
  }, 200)

  await expect.element(locator).toBeInTheDocument()
  expect(serializeSpy).toHaveBeenCalled()
})
