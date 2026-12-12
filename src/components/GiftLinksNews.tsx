import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import { useNotice } from '../lib/notices.ts'
import { useGiftsAccess } from '../lib/useGiftsAccess.ts'

const KINDS = ['Cash gifts', 'Aso-ebi', 'Wishlist']

/** Couples who can use gift links now: Gifts unlocked, the wedding still ahead and the invitation published. */
function useGiftLinksNews(published: boolean) {
  const { access } = useGiftsAccess()
  const notice = useNotice('gift-links')
  return { ...notice, showing: notice.showing && published && Boolean(access?.unlocked) && !access?.closed }
}

/**
 * Tells couples about gift links, once, the first time they open the overview after the launch. Any
 * way of closing it counts as seen, on every device. Held back while the tour is open, so two
 * pop-ups never stack.
 */
export function GiftLinksModal({ published, held }: { published: boolean; held: boolean }) {
  const { showing, dismiss } = useGiftLinksNews(published)
  const navigate = useNavigate()
  const ref = useRef<HTMLDialogElement>(null)
  const done = useRef(false)
  const open = showing && !held

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog?.open) dialog?.showModal()
  }, [open])

  function seen() {
    if (done.current) return
    done.current = true
    dismiss()
  }

  if (!showing) return null

  return (
    <dialog ref={ref} className="dialog news-dialog" aria-labelledby="gift-links-news-title" onClose={seen}>
      <p className="eyebrow">New</p>
      <h2 id="gift-links-news-title">Gift links</h2>
      <p className="muted">
        Share a link with anyone who’d like to give but can’t make it. No RSVP needed: one link each for cash,{' '}
        <span className="no-break">aso-ebi</span> and your wishlist.
      </p>
      <ul className="news-pills" aria-label="Gift links">
        {KINDS.map((k) => (
          <li key={k} className="news-pill">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
              <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
            </svg>
            {k}
          </li>
        ))}
      </ul>
      <div className="actions actions--end">
        <button type="button" className="btn btn--secondary" onClick={() => ref.current?.close()}>
          Maybe later
        </button>
        <button
          type="button"
          className="btn"
          autoFocus
          onClick={() => {
            seen()
            navigate('/app/gifts')
          }}
        >
          Get your links
        </button>
      </div>
    </dialog>
  )
}

/**
 * A one-line reminder at the top of the Gifts page, for couples who get there before seeing the
 * pop-up (from a bookmark, say). Dismissing either one dismisses both.
 */
export function GiftLinksLine({ published }: { published: boolean }) {
  const { showing, dismiss } = useGiftLinksNews(published)
  if (!showing) return null
  return (
    <p role="status" className="alert alert--info news-line">
      <span>
        <span className="news-line-label">New</span> Each tab below now has a gift link, for anyone who’d like to give
        but can’t come.
      </span>
      <button type="button" className="link-button" onClick={dismiss}>
        Got it
      </button>
    </p>
  )
}
