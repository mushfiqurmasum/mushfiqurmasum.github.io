import { useEffect, useRef, useState } from 'react'
import type { FlickrAlbum } from '../data/photography'
import { cn } from '../lib/utils'

/**
 * Flickr's embed script is loaded once, after the album links are in the DOM —
 * it scans the page for `a[data-flickr-embed]` and swaps each one for a player.
 */
const SCRIPT_ID = 'flickr-embedr'
const SCRIPT_SRC = 'https://embedr.flickr.com/assets/client-code.js'

function useFlickrEmbedScript() {
  useEffect(() => {
    if (document.getElementById(SCRIPT_ID)) return
    const script = document.createElement('script')
    script.id = SCRIPT_ID
    script.async = true
    script.src = SCRIPT_SRC
    script.charset = 'utf-8'
    document.body.appendChild(script)
  }, [])
}

/**
 * One Flickr album embed.
 *
 * Flickr's player has a fixed pixel size, so it is scaled down (never up) to
 * fit the available width — the aspect ratio is preserved and nothing is cut
 * off on small screens. Until the script runs, the link shows its thumbnail,
 * so the album is still reachable if the embed cannot load.
 */
function Album({ album }: { album: FlickrAlbum }) {
  const outerRef = useRef<HTMLDivElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const [natural, setNatural] = useState({ width: album.width, height: album.height })
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const outer = outerRef.current
    const host = hostRef.current
    if (!outer || !host) return

    const measure = () => {
      const frame = host.querySelector('iframe')
      const width = frame?.offsetWidth || album.width
      const height = frame?.offsetHeight || album.height

      if (frame) {
        // The script does not label its iframe; give it an accessible name.
        if (frame.title !== album.title) frame.title = album.title
        if (frame.getAttribute('loading') !== 'lazy') frame.setAttribute('loading', 'lazy')
      }

      setNatural((current) => (current.width === width && current.height === height ? current : { width, height }))

      const available = outer.clientWidth
      if (available > 0) setScale(Math.min(1, available / width))
    }

    measure()

    const resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(outer)

    // The player replaces the link a moment after the script runs. Only child
    // changes are observed: writing attributes back would re-trigger the observer.
    const mutationObserver = new MutationObserver(measure)
    mutationObserver.observe(host, { childList: true, subtree: true })

    const timers = [300, 800, 1600, 3000, 4500].map((ms) => window.setTimeout(measure, ms))

    return () => {
      resizeObserver.disconnect()
      mutationObserver.disconnect()
      timers.forEach(window.clearTimeout)
    }
  }, [album])

  return (
    <div ref={outerRef} className="w-full overflow-hidden rounded-xl" style={{ height: natural.height * scale }}>
      <div
        ref={hostRef}
        style={{ width: natural.width, transform: `scale(${scale})`, transformOrigin: 'top left' }}
        className="[&_iframe]:block"
      >
        <a
          data-flickr-embed="true"
          data-footer={album.footer === false ? undefined : 'true'}
          href={album.href}
          title={album.title}
        >
          <img
            src={album.thumbnail}
            width={album.width}
            height={album.height}
            alt={album.title}
            loading="lazy"
            className="block h-[300px] w-full object-cover"
          />
        </a>
      </div>
    </div>
  )
}

/** The Photography section's live galleries: a responsive grid of Flickr albums. */
export function FlickrAlbums({ albums }: { albums: FlickrAlbum[] }) {
  useFlickrEmbedScript()

  return (
    <ul className="mx-auto grid max-w-[58rem] grid-cols-1 gap-6 sm:grid-cols-2 lg:gap-8">
      {albums.map((album, index) => {
        // With an odd number of albums, the last one is centred on its own row.
        const isLoneLast = index === albums.length - 1 && albums.length % 2 === 1
        return (
          <li
            key={album.id}
            className={cn(
              'glass flex items-center justify-center rounded-3xl p-3 sm:p-4',
              isLoneLast && 'sm:col-span-2 sm:mx-auto sm:w-full sm:max-w-[calc(50%-0.75rem)] lg:max-w-[calc(50%-1rem)]',
            )}
          >
            <Album album={album} />
          </li>
        )
      })}
    </ul>
  )
}
