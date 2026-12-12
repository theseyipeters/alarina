import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { inviteAttrs } from '../invite/design.ts'
import GiftBasket from '../invite/GiftBasket.tsx'
import { namesInOrder } from '../invite/order.ts'
import '../invite/styles.ts'
import { EmptyState, LoadError } from '../components/States.tsx'
import { api } from '../lib/api.ts'
import { errorMessage, isNotFound } from '../lib/errors.ts'
import { coupleNames, formatDate } from '../lib/format.ts'
import type { GiftKind, PublicInvitation } from '../lib/types.ts'
import { useTitle } from '../lib/useTitle.ts'

const KINDS: Record<GiftKind, string> = { cash: 'a cash gift', 'aso-ebi': 'aso-ebi', wishlist: 'a gift from their wishlist' }

const UNAVAILABLE: Record<GiftKind, string> = {
  cash: 'aren’t taking cash gifts right now',
  'aso-ebi': 'aren’t taking aso-ebi orders right now',
  wishlist: 'aren’t sharing their wishlist right now',
}

const isKind = (kind: string): kind is GiftKind => kind in KINDS

const offered = (invitation: PublicInvitation, kind: GiftKind) =>
  kind === 'cash' ? invitation.giftsEnabled : kind === 'aso-ebi' ? invitation.asoEbi.length > 0 : invitation.wishlist.length > 0

type State =
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'error'; message: string }
  | { status: 'ready'; invitation: PublicInvitation }

/**
 * A gift link: one kind of gift on its own page, for people who give without replying to the
 * invitation, such as someone who can't come. No RSVP is needed, and email is optional.
 */
export default function GiveGift() {
  const { slug = '', kind = '' } = useParams()
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!isKind(kind)) return
    let cancelled = false
    api.get<{ invitation: PublicInvitation }>(`/public/invitations/${encodeURIComponent(slug)}`).then(
      ({ invitation }) => !cancelled && setState({ status: 'ready', invitation }),
      (err: unknown) => !cancelled && setState(isNotFound(err) ? { status: 'missing' } : { status: 'error', message: errorMessage(err) }),
    )
    return () => {
      cancelled = true
    }
  }, [slug, kind, attempt])

  const names = state.status === 'ready' ? coupleNames(...namesInOrder(state.invitation)) : ''
  useTitle(names ? `A gift for ${names}` : 'Send a gift')

  if (!isKind(kind) || state.status === 'missing') {
    return (
      <main id="main" className="page">
        <h1 className="visually-hidden">Send a gift</h1>
        <EmptyState card icon="envelope" title="This gift link isn’t available">
          The link may be incorrect, or the invitation isn’t published yet. Ask the couple for the right link.
        </EmptyState>
      </main>
    )
  }
  if (state.status === 'loading') return <p className="page muted">Opening the gift page…</p>
  if (state.status === 'error') {
    return (
      <main id="main" className="page">
        <h1 className="visually-hidden">Send a gift</h1>
        <LoadError
          title="The gift page didn’t open"
          message={state.message}
          onRetry={() => {
            setState({ status: 'loading' })
            setAttempt((n) => n + 1)
          }}
        />
      </main>
    )
  }

  const { invitation } = state
  return (
    <div className="inv inv--page" {...inviteAttrs(invitation)}>
      <main id="main" className="inv-column">
        <section className="inv-panel" aria-labelledby="give-title">
          <h1 id="give-title" className="gift-result-title">A gift for {names}</h1>
          {invitation.date && (
            <p className="muted">
              {names} are getting married on {formatDate(invitation.date)}. You can send {KINDS[kind]} here, whether or
              not you’re coming.
            </p>
          )}
          {offered(invitation, kind) ? (
            <GiftBasket invitation={invitation} names={names} only={kind} />
          ) : (
            <p role="status" className="alert alert--info">
              {names} {UNAVAILABLE[kind]}.
            </p>
          )}
        </section>
      </main>
    </div>
  )
}
