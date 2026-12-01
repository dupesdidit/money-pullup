'use client';

import { useEffect } from 'react';

// Smart TVs that open the plain site address go straight to TV setup, so nobody types "/tv" with a remote.
const TV_BROWSER = /Android TV|GoogleTV|Google TV|AFT[A-Z0-9]|SMART-TV|SmartTV|BRAVIA|Tizen|Web0S|webOS|HbbTV|NetCast|TV Bro|Puffin TV|AndroidTV|CrKey|Chromecast/i;

export function TvRedirect() {
  useEffect(() => {
    const ua = navigator.userAgent;
    // Android TV browsers often hide "TV" in the agent, but report no touch screen on a large Android display.
    const touchlessAndroid = /Android/i.test(ua) && navigator.maxTouchPoints === 0 && window.screen.width >= 900;
    if (TV_BROWSER.test(ua) || touchlessAndroid) window.location.replace('/tv');
  }, []);
  return null;
}
