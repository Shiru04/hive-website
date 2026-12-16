import type { Access, FieldAccess } from 'payload'

/**
 * CMS roles:
 *  - admin:  everything, including users.
 *  - editor: all content; publishes, features and manages categories.
 *  - writer: writes and publishes their own posts only.
 *  - guest:  writes drafts; cannot publish (an editor publishes for them).
 * Accounts created before roles existed have no role and count as admin.
 */
export type Role = 'admin' | 'editor' | 'writer' | 'guest'

export const roleOf = (user: unknown): Role | null => {
  if (!user) return null
  const role = (user as { role?: Role }).role
  return role || 'admin'
}

export const isAdmin: Access = ({ req }) => roleOf(req.user) === 'admin'

export const isAdminOrEditor: Access = ({ req }) => {
  const role = roleOf(req.user)
  return role === 'admin' || role === 'editor'
}

export const isAdminOrEditorField: FieldAccess = ({ req }) => {
  const role = roleOf(req.user)
  return role === 'admin' || role === 'editor'
}

/** Admins/editors: any post. Writers/guests: only posts they created. */
export const ownPostsOrEditor: Access = ({ req }) => {
  const role = roleOf(req.user)
  if (!role) return false
  if (role === 'admin' || role === 'editor') return true
  return { createdBy: { equals: req.user!.id } }
}
