/*
 * iKuai connector settings page (browser half of @local/dsh-ikuai-mcp).
 *
 * Registers a configuration page into the Plugins manager for the `ikuai-config`
 * row. Two fields — router address and API token — are written to the DSH
 * credential store via `remote.credentials`, so they never enter the profile
 * patch or the chat. The mcp-client bridge reads them through
 * `${credential:...}` templates and reconnects automatically on change.
 *
 * Plain browser module (no JSX / build step): React comes from the browser
 * module table, exactly like DSH's template client modules.
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-ikuai-mcp',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useCallback } = React

    const NS = 'ikuaiSettings'
    const URL_REF = 'IKUAI_BASE_URL'
    const TOKEN_REF = 'IKUAI_TOKEN'

    const DICT = {
      zh: {
        summary: '自定义路由器地址与个人 API 令牌',
        intro: '填写你的爱快路由器地址和个人 API 令牌。令牌保存在本机凭据库，不会写入配置或对话。保存后连接会自动重建。',
        urlLabel: '路由器地址',
        urlHint: '例如 https://192.168.1.1',
        tokenLabel: 'API 令牌',
        tokenHint: '爱快后台「系统设置 → API 令牌」生成的令牌',
        tokenPlaceholderConfigured: '已保存（留空则不修改）',
        configured: '已配置',
        save: '保存',
        saved: '已保存，正在重连…',
        saving: '保存中…',
        failed: '保存失败',
        loadFailed: '读取凭据状态失败',
        emptyUrl: '请填写路由器地址',
        emptyToken: '请填写 API 令牌',
      },
      en: {
        summary: 'Custom router address and personal API token',
        intro: 'Set your iKuai router address and personal API token. The token is kept in the local credential store, never in the profile or chat. The connection rebuilds automatically after saving.',
        urlLabel: 'Router address',
        urlHint: 'e.g. https://192.168.1.1',
        tokenLabel: 'API token',
        tokenHint: 'Token generated in iKuai admin → System settings → API token',
        tokenPlaceholderConfigured: 'Saved (leave blank to keep)',
        configured: 'Configured',
        save: 'Save',
        saved: 'Saved, reconnecting…',
        saving: 'Saving…',
        failed: 'Save failed',
        loadFailed: 'Could not read credential status',
        emptyUrl: 'Enter the router address',
        emptyToken: 'Enter the API token',
      },
    }

    function Form({ ctx, t }) {
      const [url, setUrl] = useState('')
      const [token, setToken] = useState('')
      const [urlSet, setUrlSet] = useState(false)
      const [tokenSet, setTokenSet] = useState(false)
      const [status, setStatus] = useState('idle')
      const [error, setError] = useState('')

      const load = useCallback(async () => {
        try {
          const res = await ctx.remote.credentials.describe([URL_REF, TOKEN_REF])
          if (res && res.ok && res.value) {
            setUrlSet(!!res.value[URL_REF]?.configured)
            setTokenSet(!!res.value[TOKEN_REF]?.configured)
          }
        } catch (e) {
          setError(t('loadFailed'))
        }
      }, [ctx, t])

      useEffect(() => { void load() }, [load])

      const save = useCallback(async () => {
        setError('')
        if (!url.trim() && !urlSet) { setError(t('emptyUrl')); return }
        if (!token.trim() && !tokenSet) { setError(t('emptyToken')); return }
        setStatus('saving')
        try {
          if (url.trim()) await ctx.remote.credentials.set(URL_REF, url.trim())
          if (token.trim()) await ctx.remote.credentials.set(TOKEN_REF, token.trim())
          setStatus('saved')
          setUrl('')
          setToken('')
          await load()
        } catch (e) {
          setStatus('failed')
          setError(String(e && e.message ? e.message : t('failed')))
        }
      }, [ctx, t, url, token, urlSet, tokenSet, load])

      const input = (label, value, setValue, placeholder, configured) => h('div', { key: label, style: { marginBottom: 14 } },
        h('label', { style: { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 } }, label),
        h('input', {
          type: 'text', value, placeholder,
          onChange: e => setValue(e.target.value),
          style: { width: '100%', boxSizing: 'border-box', padding: '8px 10px', fontSize: 14, borderRadius: 6, border: '1px solid var(--dsw-alias-border-l2, #888)', background: 'transparent', color: 'inherit' },
        }),
        configured ? h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-tertiary, #888)', marginTop: 4 } }, '✓ ' + t('configured')) : null,
      )

      return h('div', { style: { maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 4 } },
        h('p', { style: { fontSize: 13, lineHeight: 1.6, margin: '0 0 12px', color: 'var(--dsw-alias-label-secondary, inherit)' } }, t('intro')),
        input(t('urlLabel'), url, setUrl, urlSet ? t('urlHint') + ' · ' + t('tokenPlaceholderConfigured') : t('urlHint'), urlSet),
        input(t('tokenLabel'), token, setToken, tokenSet ? t('tokenPlaceholderConfigured') : t('tokenHint'), tokenSet),
        error ? h('div', { style: { fontSize: 13, color: '#e5484d', marginBottom: 10 } }, error) : null,
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 12 } },
          h('button', {
            type: 'button', onClick: () => void save(),
            disabled: status === 'saving',
            style: { padding: '8px 18px', fontSize: 14, borderRadius: 6, cursor: status === 'saving' ? 'default' : 'pointer', border: 0, background: 'var(--dsw-alias-state-business-primary, #247bbf)', color: '#fff' },
          }, status === 'saving' ? t('saving') : t('save')),
          status === 'saved' ? h('span', { style: { fontSize: 13, color: '#30a46c' } }, t('saved')) : null,
        ),
      )
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.credentials'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, DICT), 'ikuai-settings: dictionaries')
        const render = ({ t, view }) => {
          if (view === 'summary') return t('summary')
          return h(Form, { ctx, t })
        }
        // Bundle detail page: the whole bundle's own configuration section.
        ctx.effect(() => ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          name: 'plugins.bundle.config',
          key: '@local/dsh-ikuai-mcp',
          locale: NS,
        }, render)), 'ikuai-settings: bundle config page')
        // Row detail page: the ikuai-config row's own configuration.
        ctx.effect(() => ctx.slots.inject('plugins.row.config', () => ctx.slots.register({
          name: 'plugins.row.config',
          key: '@local/dsh-ikuai-mcp#ikuai-config',
          locale: NS,
        }, render)), 'ikuai-settings: row config page')
      },
    }
  },
})
