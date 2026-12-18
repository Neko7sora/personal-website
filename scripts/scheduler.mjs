// Deploy as a separate Cron Worker. Keep the hook URL in a Worker secret.
export default {
  async scheduled(_event, env) {
    if (!env.DEPLOY_HOOK_URL) throw new Error('Missing DEPLOY_HOOK_URL')
    const response = await fetch(env.DEPLOY_HOOK_URL, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(30000),
    })
    if (!response.ok) throw new Error(`Workers Builds returned HTTP ${response.status}`)
  },
}
