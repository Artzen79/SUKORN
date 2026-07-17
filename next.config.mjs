/** @type {import('next').NextConfig} */
export default {
  images: {
    // upload.wikimedia.org rate-limits Next's server-side optimizer proxy (429);
    // load these directly in the browser instead.
    unoptimized: true,
  },
};
