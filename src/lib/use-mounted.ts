import { useEffect, useState } from "react";

/** False on the server and the first client render, true after mount. Use to
 *  gate values that come from persisted client state (localStorage) so the
 *  first paint matches the server and avoids hydration mismatches. */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
