let shut: Promise<void> | null = null;

/** The next page is made ready but not shown until `closed`: the old one stays behind the closing blades. */
export function holdPage(closed: Promise<unknown>) {
  const mine: Promise<void> = closed.then(() => {}, () => {}).then(() => { if (shut === mine) shut = null; });
  shut = mine;
}
/** Called while the page of Atlas and Kadraj renders. React keeps the old page until the promise is done. */
export function waitForShutter() {
  if (shut) throw shut;
}
