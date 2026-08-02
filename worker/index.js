/**
 * ChatGPT Sites / Cloudflare Worker entry point.
 *
 * The product is a browser-only SPA. This worker has no application API and
 * delegates every request to the build's static asset binding.
 */
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request)
  },
}
