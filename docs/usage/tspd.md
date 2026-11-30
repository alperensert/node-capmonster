---
label: TSPD
icon: shield
order: 84
---

# TSPD

Solve TSPD challenges. **Proxy is required.** *Changed in v1.1.0:* pass `metadata`; without it the old `TSPDTask` request is sent with a deprecation warning.

## Basic usage

```ts
import { TSPDTask } from "node-capmonster"

const client = new TSPDTask("<api_key>")

const task = client.task({
    websiteURL: "https://example.com",
    metadata: {
        tspdCookie: "TS386a400d029=08...; TSd2153684027=08...",
        htmlPageBase64: "<base64 of the challenge page>",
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
| `metadata.tspdCookie` | string | Yes | Cookies from the challenge page |
| `metadata.htmlPageBase64` | string | Yes | The whole challenge page, base64-encoded |
| `proxy` | ProxyConfig | **Yes** | See [Proxy & User Agent](/usage/proxy-and-user-agent/) |

## Response

| Field | Type | Description |
|-------|------|-------------|
| `Domains` | object | Cookies to set, keyed by domain |
