import "react";
declare module "react" {
  // The app router runs React 19, where inert is a boolean; the installed types are for 18.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- must repeat React's own signature
  interface HTMLAttributes<T> {
    inert?: boolean;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- must repeat React's own signature
  interface DetailsHTMLAttributes<T> {
    /** Details with the same name: opening one closes the others. */
    name?: string;
  }
}
declare global {
  interface Document {
    startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> };
  }
}
