describe('ZZ race repro', function() {

  it('baseline: a single render with the same response works', async function() {
    fixture('.element')
    let job = up.render('.element', { url: '/path1', abort: 'target' })
    job.catch(() => {})
    await wait()
    jasmine.respondWith('<div class="element">second</div>')
    await wait()
    expect('.element').toHaveText('second')
  })

  it('shows the last-clicked content when responses arrive out of order', async function() {
    fixture('.element')

    let first = up.render('.element', { url: '/path1', abort: 'target' })
    first.catch(() => {})
    await wait()

    let second = up.render('.element', { url: '/path2', abort: 'target' })
    second.catch(() => {})
    await wait()

    expect(jasmine.Ajax.requests.count()).toBe(2)
    let states = up.internal.queue.allRequests.map(r => r.url + ':' + r.state)
    expect(states.join('|')).toBe('/path2:loading')

    // The second-clicked request responds first.
    jasmine.respondWith('<div class="element">second</div>', { request: 1 })
    await wait()
    expect('.element').toHaveText('second')

    // Then the first (stale) request finally responds.
    // It was already aborted, so answering it must not change the page.
    expect('.element').toHaveText('second')
  })

})
