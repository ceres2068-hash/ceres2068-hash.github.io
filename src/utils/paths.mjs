const address = process.env.SITE_URL?.trim()
const url = address ? new URL(address) : null
export const base = url?.pathname.replace(/\/?$/, '/') || '/'
export const site = url?.origin
export const paths = { about: '', research: 'research/', publications: 'publications/', photography: 'photography/' }
export const labels = { about: 'About', research: 'Research', publications: 'Publications', photography: 'Photography Portfolio' }
