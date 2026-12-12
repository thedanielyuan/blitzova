const version = '82e7ce23cd35afc42961'
const files = {"/assets/dm-sans-latin-ext-wght-normal-BOFOeGcA.woff2":"sha256-pdOP6Z+TAnVoSZm0YscSP6oGPZ5E5ztLJBcj2ISqD0k=","/assets/dm-sans-latin-wght-normal-Xz1IZZA0.woff2":"sha256-n+pgipR+ZwIMM8rZpv49YMVBGd+4z/h3aKgRehXtdUM=","/assets/import-quiz-BbTn5dhM.js":"sha256-3yLkmBXIgoKUpNg3MmjvzzLs306syrwGkCcAy4dTniw=","/assets/index-BOe3d6cY.css":"sha256-NKt2yXz+Yl9bm7evQSZE7oaqvrQS0U7LIfkj4TgC3bQ=","/assets/index-CIorsf3z.js":"sha256-5LIJucJlR135gjrzWSTKjwS0/4EtkWRtO55M3z/fCX8=","/assets/outfit-latin-ext-wght-normal-DdQaqQDo.woff2":"sha256-D1PRwDs5GNdEqEO1A5AB7jFpXKHiVeORQYjfgb60Yek=","/assets/outfit-latin-wght-normal-Bc-8i84L.woff2":"sha256-bBjVef2Hw3dr4Gi3YsvIP946y1Q9Seq9Ot6ELrmH6Ic=","/assets/reader-4EEhdCY5.js":"sha256-TjsVl5Rb9VRs7hO+sbpeM60ywkxiaZk0Zgzo/F+8QJw=","/assets/universal-single-thread-BNNNAswE.js":"sha256-9ScbDL8Md1Ds8FlohHP7VNksZg7KZnCwqZp4RJjGYoY=","/blitzova-32.png":"sha256-zT5DnvdRYDJiWvdZO+2zX7PGVi6oTanbcD7V/pHM+us=","/blitzova-logo.svg":"sha256-Xva5+N1jJmidXKJRT29aAYwX0VIfQ+GscbTrO7BqhNM=","/blitzova-touch.png":"sha256-zMiMq3HhFD1GvsIsHENquB84jOnHqb9S8RXz8mDQS9c=","/blitzova.svg":"sha256-ZlYpJyibASoSylmVh8Hr1OhDICKlGHAUY1w3gXkq0DU=","/bolt.svg":"sha256-4kmRR+lq9MFypX6YvJs5b+P3krEcdG78SrhrQxwdCk4=","/camera.html":"sha256-A5/0G5unQsGwGRbwQlGCx0jMMQJDT58Zw/sfaCH/d+8=","/example.csv":"sha256-lRF4SC7arRKNZ9lwR2PJptXn8i3X5P2F+nMX3me86E4=","/icon-192.png":"sha256-T3Rsp0SgcVtw8ZGT3USjXyHM7PmWvbz7VFH2Z+unTP0=","/icon-512.png":"sha256-5T6ZOGOv+OZnW/soxoXLD+96ucdhMmyboYUpgYVP1oQ=","/":"sha256-A5/0G5unQsGwGRbwQlGCx0jMMQJDT58Zw/sfaCH/d+8=","/licenses.txt":"sha256-dQ4QHOPa0J9ZUC+oubmc8P1cPyO9D27Ou5GCDBLVjNk=","/manifest.webmanifest":"sha256-xHlB6B1+rZlx6jq12GXxy3IZaCFMbn50ZTvtFgKJKpQ=","/reader/LICENSE.txt":"sha256-xllut76FgcGL5zbIRvuRc7aezPbvlMUTWJPsVr2Sugg=","/reader/eng.traineddata.gz":"sha256-RbTLNGckrBd08cNvQvGCuIe82yjr5j5v/5CsQfP8/5E=","/reader/tesseract-core-lstm.wasm.js":"sha256-d1o1328q4QDgJglEPmvVyvzQeYPdYXVFTKSkMqdzBoc=","/reader/tesseract-core-simd-lstm.wasm.js":"sha256-nXxD+yBtyfSEdSKLRr81+Ij6nmJZ2i5n1adcdwSfLcc=","/reader/worker.min.js":"sha256-OGRVmQQyOcDrbbCKZQSpLc3CkiAFNfPpM5zXfERDuEI=","/reader/worker.min.js.LICENSE.txt":"sha256-RfVBca6qHRDAwaZvN0t7uh8CRysUh/voku7AT4QAAqw="}
// offline.js supplies the release version and file digests at build time.
const scope = new URL(self.registration.scope).pathname
const prefix = 'blitzova-web-' + encodeURIComponent(scope) + '-'
const release = prefix + version
// Names the running release and the one it replaced.
const state = prefix + 'state'

async function releases() {
  try {
    const saved = await caches.match(scope + 'release', { cacheName: state })
    return saved ? await saved.json() : {}
  } catch {
    // Without the note this is a first install: there is nothing to keep.
    return {}
  }
}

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

// Phones rarely close old tabs, so the browser alone would wait for days. A
// page that is idle on its home screen asks the next release to take over.
self.addEventListener('message', (event) => {
  if (event.data === 'activate') event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // A page of the replaced release may be open in the middle of a game.
      // The host no longer has its hashed files, so keep the ones this release
      // lacks until the release after this one.
      const { current, previous } = await releases()
      const replaced = current === release ? previous : current
      const record = JSON.stringify({ current: release, previous: replaced })
      await (await caches.open(state)).put(scope + 'release', new Response(record))
      // A release that is still downloading owns a cache too. Changing one now
      // could break that release offline, so leave the tidying to it.
      if (!self.registration.installing && !self.registration.waiting) {
        for (const name of await caches.keys()) {
          if (!name.startsWith(prefix) || [release, state].includes(name)) continue
          if (name !== replaced) {
            await caches.delete(name)
            continue
          }
          // The big text reader keeps its paths, so it is not stored twice.
          const cache = await caches.open(name)
          for (const request of await cache.keys()) {
            const path = new URL(request.url).pathname.slice(scope.length - 1)
            if (Object.hasOwn(files, path)) await cache.delete(request)
          }
        }
      }
      await self.clients.claim()
    })(),
  )
})

async function replacedFile(key, request) {
  const { previous } = await releases()
  const hit = previous && (await caches.match(key, { cacheName: previous, ignoreVary: true }))
  return hit || fetch(request)
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || !url.pathname.startsWith(scope)) return
  const relative = url.pathname.slice(scope.length)
  const path = relative === 'index.html' ? '/' : '/' + relative
  const key = scope + path.slice(1)
  if (!Object.hasOwn(files, path)) {
    // Only a page of the replaced release asks for a path this release lacks.
    // A new page is never given an old file, and nothing is stored here.
    // A navigation always belongs to the current release, even for a page it dropped.
    if (request.mode !== 'navigate' && !url.search && !/^api\/|(^|\/)\./.test(relative))
      event.respondWith(replacedFile(key, request))
    return
  }

  // Only the public build can populate this cache. Never store query strings,
  // session responses, camera frames or anything from the embedded player.
  event.respondWith(
    caches.match(key, { cacheName: release, ignoreVary: true }).then((hit) => hit || fetch(request)),
  )
})
