import { Hono } from 'hono'

const electricUrl = process.env.ELECTRIC_URL ?? 'http://localhost:3000'

const electric = new Hono()

// Transparent proxy to ElectricSQL — strips /api/electric prefix, forwards the rest
electric.all('/*', async (c) => {
  const path = c.req.path.replace('/api/electric', '')
  const search = new URL(c.req.url).search
  const targetUrl = `${electricUrl}${path}${search}`

  const response = await fetch(targetUrl, {
    method: c.req.method,
    headers: c.req.raw.headers,
    body: c.req.method !== 'GET' && c.req.method !== 'HEAD' ? c.req.raw.body : undefined,
  })

  // Remove content-encoding and content-length: Bun/Node fetch auto-decompresses
  // the body but keeps the original headers, which causes the browser to try to
  // decompress already-decompressed data and fail silently.
  const headers = new Headers(response.headers)
  headers.delete('content-encoding')
  headers.delete('content-length')

  return new Response(response.body, {
    status: response.status,
    headers,
  })
})

export default electric
