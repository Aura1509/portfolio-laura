/*
  What the hero tells the rider while it scrolls away: how far the melt has gone (0 to 1)
  and where the big head is on screen, so the mini appears right where the big one shrinks.
*/
export const handoff = {
  p: 0,
  /** the big head's centre and size in viewport pixels, null before the hero mounts */
  head: null as null | { x: number; y: number; size: number },
};
