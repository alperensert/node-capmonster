---
label: Turnstile Waitroom
icon: sync
order: 83
---

# Cloudflare Waiting Room

Pass a Cloudflare waiting room. **Proxy is required.** *Changed in v1.1.0:* with `htmlPageBase64` the documented `TurnstileTask` request with `cloudflareTaskType: "wait_room"` is sent; without it, the old `TurnstileWaitroomTask` request is sent with a deprecation warning.

## Basic usage

```ts
import { TurnstileWaitroomTask } from "node-capmonster"

const client = new TurnstileWaitroomTask("<api_key>")

const task = client.task({
    websiteURL: "https://example.com",
    websiteKey: "<site_key>",
    htmlPageBase64: "<base64 of the waiting room page>",
    userAgent: "<the browser's User-Agent>",
    proxy: {
        proxyType: "http",
        proxyAddress: "1.2.3.4",
        proxyPort: 8080,
    },
})

const taskId = await client.createWithTask(task)
const result = await client.joinTaskResult(taskId)

console.log(result.cf_clearance)
```

## Request parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `websiteURL` | string | Yes | Page URL |
| `websiteKey` | string | Yes | Turnstile site key |
| `htmlPageBase64` | string | Yes | The waiting room page, base64-encoded |
| `userAgent` | string | Yes | User-Agent the page was loaded with (a client-wide `setUserAgent` value replaces it); the SDK warns without one |
| `proxy` | ProxyConfig | **Yes** | See [Proxy & User Agent](/usage/proxy-and-user-agent/) |

## Response

| Field | Type | Description |
|-------|------|-------------|
| `cf_clearance` | string | Cloudflare clearance cookie |
