const version = '1e7a21d181a75c15a3ec'
const files = {"/assets/dm-sans-latin-ext-wght-normal-BOFOeGcA.woff2":"sha256-pdOP6Z+TAnVoSZm0YscSP6oGPZ5E5ztLJBcj2ISqD0k=","/assets/dm-sans-latin-wght-normal-Xz1IZZA0.woff2":"sha256-n+pgipR+ZwIMM8rZpv49YMVBGd+4z/h3aKgRehXtdUM=","/assets/import-quiz-D7NfytW8.js":"sha256-rDmZu45lKW7e9RCx4qKrwruZrcnEGTTsYyU8/uSpHl8=","/assets/index-B84H63ug.css":"sha256-3reElogcibIg3KJPDOwClfl4ivvzcYq5qqYntiGk7DQ=","/assets/index-CqEDOrB6.js":"sha256-OUGNUAAq45L89RVlmipJ8xM8OXrnYa+/p0p1M6/AZeE=","/assets/outfit-latin-ext-wght-normal-DdQaqQDo.woff2":"sha256-D1PRwDs5GNdEqEO1A5AB7jFpXKHiVeORQYjfgb60Yek=","/assets/outfit-latin-wght-normal-Bc-8i84L.woff2":"sha256-bBjVef2Hw3dr4Gi3YsvIP946y1Q9Seq9Ot6ELrmH6Ic=","/assets/reader-Bv_WXclz.js":"sha256-uT8xrLzqhDm8v0Y3Uw8Lpe0tC34YYO8bUrnnIloo+pQ=","/assets/universal-single-thread-BNNNAswE.js":"sha256-9ScbDL8Md1Ds8FlohHP7VNksZg7KZnCwqZp4RJjGYoY=","/blitzova-32.png":"sha256-zT5DnvdRYDJiWvdZO+2zX7PGVi6oTanbcD7V/pHM+us=","/blitzova-logo.svg":"sha256-Xva5+N1jJmidXKJRT29aAYwX0VIfQ+GscbTrO7BqhNM=","/blitzova-touch.png":"sha256-zMiMq3HhFD1GvsIsHENquB84jOnHqb9S8RXz8mDQS9c=","/blitzova.svg":"sha256-ZlYpJyibASoSylmVh8Hr1OhDICKlGHAUY1w3gXkq0DU=","/bolt.svg":"sha256-4kmRR+lq9MFypX6YvJs5b+P3krEcdG78SrhrQxwdCk4=","/example.csv":"sha256-lRF4SC7arRKNZ9lwR2PJptXn8i3X5P2F+nMX3me86E4=","/icon-192.png":"sha256-T3Rsp0SgcVtw8ZGT3USjXyHM7PmWvbz7VFH2Z+unTP0=","/icon-512.png":"sha256-5T6ZOGOv+OZnW/soxoXLD+96ucdhMmyboYUpgYVP1oQ=","/":"sha256-Mj2Oj3SDCgzdmaQihs5l/6pvkw7A1ItgQ28jecGuydk=","/licenses.txt":"sha256-dQ4QHOPa0J9ZUC+oubmc8P1cPyO9D27Ou5GCDBLVjNk=","/manifest.webmanifest":"sha256-xHlB6B1+rZlx6jq12GXxy3IZaCFMbn50ZTvtFgKJKpQ=","/reader/LICENSE.txt":"sha256-xllut76FgcGL5zbIRvuRc7aezPbvlMUTWJPsVr2Sugg=","/reader/eng.traineddata.gz":"sha256-RbTLNGckrBd08cNvQvGCuIe82yjr5j5v/5CsQfP8/5E=","/reader/tesseract-core-lstm.wasm.js":"sha256-d1o1328q4QDgJglEPmvVyvzQeYPdYXVFTKSkMqdzBoc=","/reader/tesseract-core-simd-lstm.wasm.js":"sha256-nXxD+yBtyfSEdSKLRr81+Ij6nmJZ2i5n1adcdwSfLcc=","/reader/worker.min.js":"sha256-OGRVmQQyOcDrbbCKZQSpLc3CkiAFNfPpM5zXfERDuEI=","/reader/worker.min.js.LICENSE.txt":"sha256-RfVBca6qHRDAwaZvN0t7uh8CRysUh/voku7AT4QAAqw="}
// offline.js supplies the release version and file digests at build time.
const scope = new URL(self.registration.scope).pathname
const prefix = 'blitzova-web-' + encodeURIComponent(scope) + '-'
const release = prefix + version

self.addEventListener('install', (event) => {
  // A partial deploy must never replace a working offline app. addAll is
  // atomic and integrity checks prevent mixing files from two releases.
  const requests = Object.entries(files).map(
    ([path, integrity]) =>
      new Request(new URL('.' + path, self.registration.scope), {
        cache: 'reload',
        credentials: 'omit',
        redirect: 'error',
        integrity,
      }),
  )
  event.waitUntil(caches.open(release).then((cache) => cache.addAll(requests)))
})

// Let the browser wait for old tabs to close before switching releases.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      const stale = names.filter((name) => name.startsWith(prefix) && name !== release)
      await Promise.all(stale.map((name) => caches.delete(name)))
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || !url.pathname.startsWith(scope)) return
  const relative = url.pathname.slice(scope.length)
  const path = relative === 'index.html' ? '/' : '/' + relative
  if (!Object.hasOwn(files, path)) return

  // Only the public build can populate this cache. Never store query strings,
  // session responses, camera frames or anything from the embedded player.
  event.respondWith(
    caches
      .match(scope + path.slice(1), { cacheName: release, ignoreVary: true })
      .then((hit) => hit || fetch(request)),
  )
})
