import { useState } from 'react';
import { UI_TOGGLE_ENABLED, UI_VERSION_KEY, newUiHref } from '@/lib/newUiUrl';

/**
 * Header toggle that opens the current route in the re-branded UI. It is part of `TopBar`, so it shows on every
 * dashboard screen until the user flips it. The choice is remembered for the new UI's "Switch to Old Version" toggle.
 *
 * Label + toggle like `VersionSwitch` in apex-theme-price-intelligence ("Switch to Old Version"), but deliberately
 * loud and worded as an invitation ("Try New Dashboard"): this is the call to
 * action that moves users to the new version, so it is a gradient pill with a pulsing glow ring and a
 * toggle knob that nudges sideways. Both animations stop once it is flipped and for users who prefer reduced motion.
 * The new UI's way back stays quiet on purpose.
 */
export function SwitchToNewUi() {
  const [on, setOn] = useState(false);

  const open = () => {
    if (on) return;
    setOn(true); // let the toggle finish sliding before the page changes
    try {
      localStorage.setItem(UI_VERSION_KEY, 'new');
    } catch {
      /* storage can be blocked; the redirect below still works */
    }
    window.setTimeout(() => {
      // Read the location now: the panel navigates without reloading, so it may differ from when this rendered.
      window.location.assign(newUiHref(window.location.pathname, window.location.search));
    }, 180);
  };

  // Switched off by VITE_DISPLAY_UI_TOGGLE_BUTTON: users then have no way to reach the new version from here.
  if (!UI_TOGGLE_ENABLED) return null;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={open}
      className={`inline-flex shrink-0 items-center gap-2.5 rounded-full bg-[linear-gradient(90deg,#7847dc,#3b5bdb)] py-1.5 pr-2 pl-3 text-sm font-semibold whitespace-nowrap text-white shadow-md ring-1 ring-white/40 transition hover:scale-[1.03] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${on ? '' : 'animate-attention-glow motion-reduce:animate-none'}`}
    >
      {/* "NEW" chip, parked: it repeated the word "New" next to the label. Uncomment to bring it back.
      <span aria-hidden className="rounded bg-white px-1.5 py-0.5 text-[10px] leading-none font-extrabold tracking-wide text-[#4a1d8f] max-sm:hidden">
        NEW
      </span>
      */}
      <span>Try New Dashboard</span>
      {/* Toggle with its state written inside (OFF until flipped), so it reads as a switch, not decoration. */}
      <span aria-hidden className={`relative h-6 w-14 shrink-0 rounded-full transition-colors ${on ? 'bg-white' : 'bg-black/25'}`}>
        <span className={`absolute inset-y-0 flex items-center text-[10px] leading-none font-extrabold tracking-wide ${on ? 'left-2.5 text-[#5b2fb8]' : 'right-2 text-white'}`}>
          {on ? 'ON' : 'OFF'}
        </span>
        <span
          className={`absolute top-0.5 left-0.5 size-5 rounded-full shadow-sm transition-transform ${on ? 'translate-x-8 bg-[#5b2fb8]' : 'animate-attention-nudge bg-white motion-reduce:animate-none'}`}
        />
      </span>
    </button>
  );
}
