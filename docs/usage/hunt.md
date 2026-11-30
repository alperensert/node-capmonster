---
label: Hunt
icon: shield
order: 85
---

# Hunt

Solve Hunt captchas. **Proxy is required.** *Changed in v1.1.0:* pass `metadata`; the old `websiteKey` form still sends the old `HuntTask` request with a deprecation warning.

## Basic usage

```ts
import { HuntTask } from "node-capmonster"

const client = new HuntTask("<api_key>")

const task = client.task({
    websiteURL: "https://example.com",
    metadata: {
        apiGetLib: "https://example.com/hd-api/external/apps/<app-hash>/api.js",
        // either data (the "meta.token" from the site's error response)...
        data: "<meta_token>",
        // ...or widgetUrl, not both
    },
    proxy: {
        proxyType: "http",
        proxyAddress: "1.2.3.4",
        proxyPort: 8080,
    },
})

const taskId = await client.createWithTask(task)
const result = await client.joinTaskResult(taskId)

console.log(result)
```

## Request parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `websiteURL` | string | Yes | Page URL |
| `metadata.apiGetLib` | string | Yes | Full URL of the page's api.js |
| `metadata.data` | string | No | `meta.token` from the site's captcha error response |
| `metadata.widgetUrl` | string | No | Address of the captcha widget page; not together with `data` |
| `proxy` | ProxyConfig | **Yes** | See [Proxy & User Agent](/usage/proxy-and-user-agent/) |

## Response

| Field | Type | Description |
|-------|------|-------------|
| `(solution)` | object | The solution object returned by the API |

!!!warning
`createWithTask` throws a `CapmonsterError` (`ERROR_INVALID_TASK_DATA`) if `metadata` is given without a proxy, or with both `data` and `widgetUrl`.
!!!
