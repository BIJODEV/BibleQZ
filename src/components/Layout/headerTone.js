import { createContext, useContext, useEffect, useState } from 'react';

/*
 * The header has no bar of its own: it takes the look of whatever starts the page.
 *  - 'overlay': it sits on a photograph (the home slider) in white, and turns night once scrolled;
 *  - 'dark':    the page opens on a night band, so the header is night too;
 *  - 'light':   the page opens on white, so the header is white with ink text;
 *  - 'paper':   the same on the paper-tone grey (the games' setup screens).
 * Routes set a default (see Header); a screen that differs from its route's default
 * (a game's light setup screen) calls useHeaderTone while it is shown.
 */
export const HeaderToneContext = createContext({ override: null, setOverride: () => {} });

export const HeaderToneProvider = ({ children }) => {
  const [override, setOverride] = useState(null);
  return <HeaderToneContext.Provider value={{ override, setOverride }}>{children}</HeaderToneContext.Provider>;
};

export const useHeaderTone = (tone) => {
  const { setOverride } = useContext(HeaderToneContext);
  useEffect(() => {
    setOverride(tone);
    return () => setOverride(null);
  }, [tone, setOverride]);
};

export const ROUTE_TONES = {
  '/': 'overlay',
  '/games': 'dark',
  '/create': 'dark',
};
