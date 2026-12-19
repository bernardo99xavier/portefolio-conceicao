// Pieces temporarily off sale. They stay in the catalogue grid with a
// "temporarily unavailable" label, but can't be opened or bought, and
// npm run links closes their payment links. Remove an id (then run
// npm run links) to put the piece back on sale. Ids with no photos yet
// aren't on the site, but get the label once their photos are added.
export const UNAVAILABLE = []
