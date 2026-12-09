/* eslint-env jest */
import { getRelativeURL, parseRelativeURL } from './relativize-url'

describe('getRelativeURL', () => {
  it('treats loopback spellings of the same origin as relative', () => {
    // The router builds its base URL from the bind address (127.0.0.1),
    // while NextURL canonicalizes loopback hosts to `localhost` inside
    // the proxy, so the rewrite comes back with a different spelling.
    expect(
      getRelativeURL('http://localhost:3115/b', 'http://127.0.0.1:3115/a')
    ).toBe('/b')
    expect(
      getRelativeURL('http://127.0.0.1:3115/b', 'http://localhost:3115/a')
    ).toBe('/b')
    expect(
      getRelativeURL('http://[::1]:3115/b', 'http://localhost:3115/a')
    ).toBe('/b')
    expect(
      parseRelativeURL('http://localhost:3115/b?x=1', 'http://127.0.0.1:3115/a')
    ).toEqual({ url: '/b?x=1', isRelative: true })
  })

  it('keeps other origins absolute', () => {
    expect(
      getRelativeURL('http://example.com:3115/b', 'http://127.0.0.1:3115/a')
    ).toBe('http://example.com:3115/b')
    expect(
      getRelativeURL('https://localhost:3115/b', 'http://127.0.0.1:3115/a')
    ).toBe('https://localhost:3115/b')
    expect(
      getRelativeURL('http://localhost:3116/b', 'http://127.0.0.1:3115/a')
    ).toBe('http://localhost:3116/b')
  })

  it('still relativizes an exact origin match', () => {
    expect(getRelativeURL('http://example.com/b', 'http://example.com/a')).toBe(
      '/b'
    )
    expect(getRelativeURL('/b', 'http://127.0.0.1:3115/a')).toBe('/b')
  })
})
