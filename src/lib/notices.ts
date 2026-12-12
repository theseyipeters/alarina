import { useState } from 'react'
import { useAuth } from '../auth/useAuth.ts'
import { api } from './api.ts'
import type { Session } from './types.ts'

/** New-feature announcements a couple can dismiss. The ids match NOTICES on the server. */
export type NoticeId = 'gift-links'

/**
 * Until when the Gifts tab says "New" for gift links: 30 days from launch.
 * Set to 30 days after the release date when this ships.
 */
export const GIFT_LINKS_NEW_UNTIL = Date.parse('2027-01-11T00:00:00+01:00')

/**
 * Whether an announcement is still showing, and a way to dismiss it. Dismissing hides it at once and
 * tells the server, so it stays gone on their other devices; if that fails it simply shows next visit.
 */
export function useNotice(id: NoticeId) {
  const { state, refresh } = useAuth()
  const [hidden, setHidden] = useState(false)
  const dismissed = state.status === 'signedIn' && state.user.dismissedNotices.includes(id)

  function dismiss() {
    setHidden(true)
    api.post<Session>(`/auth/notices/${id}/dismiss`).then(refresh, () => {})
  }

  return { showing: state.status === 'signedIn' && !dismissed && !hidden, dismiss }
}
