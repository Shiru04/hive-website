import type { Access } from 'payload'

/** Anyone (the public site) can read. */
export const anyone: Access = () => true

/** Only signed-in CMS users can write. */
export const authenticated: Access = ({ req }) => Boolean(req.user)
