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
export const HeaderToneContext = createContext({
  override: null,
  setOverride: () => {},
  navHidden: false,
  headerHidden: false,
  setHidden: () => {},
});

export const HeaderToneProvider = ({ children }) => {
  const [override, setOverride] = useState(null);
  const [hidden, setHidden] = useState({ nav: false, header: false });
  return (
    <HeaderToneContext.Provider
      value={{ override, setOverride, navHidden: hidden.nav, headerHidden: hidden.header, setHidden }}
    >
      {children}
    </HeaderToneContext.Provider>
  );
};

export const useHeaderTone = (tone) => {
  const { setOverride } = useContext(HeaderToneContext);
  useEffect(() => {
    setOverride(tone);
    return () => setOverride(null);
  }, [tone, setOverride]);
};

/* On phones, lets a screen take the space of the bottom bar and, for games, the header too. */
export const useHideChrome = ({ nav = false, header = false }) => {
  const { setHidden } = useContext(HeaderToneContext);
  useEffect(() => {
    setHidden({ nav, header });
    return () => setHidden({ nav: false, header: false });
  }, [nav, header, setHidden]);
};

export const ROUTE_TONES = {
  '/': 'overlay',
  '/games': 'dark',
  '/create': 'dark',
};
