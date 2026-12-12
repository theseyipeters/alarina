import CopyLink from './CopyLink.tsx'

const WHAT = { cash: 'a cash gift', 'aso-ebi': 'aso-ebi', wishlist: 'from your wishlist' } as const

const NAME = { cash: 'cash gifts', 'aso-ebi': 'aso-ebi', wishlist: 'your wishlist' } as const

const whatsapp = (link: string, kind: keyof typeof WHAT) =>
  `https://wa.me/?text=${encodeURIComponent(
    kind === 'aso-ebi' ? `You can order our wedding aso-ebi here: ${link}` : `If you’d like to send us a wedding gift, you can do it here: ${link}`,
  )}`

/**
 * The gift link for one kind of gift: for people who'd like to give without replying to the
 * invitation, such as someone who can't come. They don't need to RSVP, and email is optional.
 */
export default function GiftLinkCard({ kind, link, enabled }: { kind: keyof typeof WHAT; link: string | null; enabled: boolean }) {
  return (
    <section className="card" aria-labelledby={`gift-link-${kind}`}>
      <h2 id={`gift-link-${kind}`}>Gift link</h2>
      <p className="muted">
        For anyone who wants to give {WHAT[kind]} without replying to your invitation, such as someone who can’t come.
        It opens a page with only this kind of gift.
      </p>
      {link ? (
        <>
          <CopyLink link={link} label={`Gift link for ${NAME[kind]}`} event="gift_link_copied" />
          <a className="btn btn--secondary" href={whatsapp(link, kind)} target="_blank" rel="noopener noreferrer">
            Share on WhatsApp<span className="visually-hidden"> (opens in a new tab)</span>
          </a>
          {!enabled && <p className="hint">The page says it isn’t available until you switch this on.</p>}
        </>
      ) : (
        <p className="hint">Your link appears here once your invitation is published.</p>
      )}
    </section>
  )
}
