import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Ensures direct links like https://site.com/#vision scroll correctly after React renders.
 */
const HashScroll = () => {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;

    const id = location.hash.replace("#", "");
    if (!id) return;

    let cancelled = false;

    const tryScroll = (attempt: number) => {
      if (cancelled) return;

      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      if (attempt < 30) {
        requestAnimationFrame(() => tryScroll(attempt + 1));
      }
    };

    requestAnimationFrame(() => tryScroll(0));

    return () => {
      cancelled = true;
    };
  }, [location.hash, location.pathname]);

  return null;
};

export default HashScroll;
