"use client";

let loading: Promise<any> | null = null;

/** Loads Leaflet from a CDN once, cached. Avoids an npm dependency for the
 *  one interactive map this app needs. */
export function loadLeaflet(): Promise<any> {
  if (typeof window === "undefined") return Promise.reject(new Error("client only"));
  if ((window as any).L) return Promise.resolve((window as any).L);
  if (loading) return loading;

  loading = new Promise((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(css);

    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => resolve((window as any).L);
    script.onerror = () => reject(new Error("โหลดแผนที่ไม่สำเร็จ"));
    document.body.appendChild(script);
  });
  return loading;
}

// same default the server uses (src/lib/order-service.ts) when env is unset
export const STORE_LOCATION = {
  lat: Number(process.env.NEXT_PUBLIC_STORE_LAT ?? "13.7563"),
  lng: Number(process.env.NEXT_PUBLIC_STORE_LNG ?? "100.5018"),
};
