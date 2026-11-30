declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    /** Secret that unlocks producer controls and stage playback reporting. Set it in the host's secrets (locally: .dev.vars). */
    PRODUCER_KEY?: string;
  }
}
