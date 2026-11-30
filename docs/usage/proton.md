---
label: Proton
icon: shield
order: 78
---

# Proton

Solve Proton captchas. **Proxy is required.** *Since v1.1.0.*

## Basic usage

```ts
import { ProtonTask } from "node-capmonster"

const client = new ProtonTask("<api_key>")

const task = client.task({
    websiteURL: "https://account.proton.me",
    metadata: {
        HumanVerificationToken: "<token from the site's response>",
        pageAction: "login", // or "signup"
    },
    proxy: {
        proxyType: "http",
        proxyAddress: "1.2.3.4",
        proxyPort: 8080,
    },
})

const taskId = await client.createWithTask(task)
const result = await client.joinTaskResult(taskId)

console.log(result.data.tokens)
```

## Request parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `websiteURL` | string | Yes | Page URL |
| `metadata.HumanVerificationToken` | string | Yes | Token from the site's response |
| `metadata.pageAction` | string | Yes | `login` or `signup` |
| `proxy` | ProxyConfig | **Yes** | See [Proxy & User Agent](/usage/proxy-and-user-agent/) |

## Response

| Field | Type | Description |
|-------|------|-------------|
| `data.tokens` | string | Solution token |

!!!warning
`createWithTask` throws a `CapmonsterError` (`ERROR_INVALID_TASK_DATA`) without a proxy.
!!!
