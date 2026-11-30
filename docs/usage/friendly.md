---
label: Friendly Captcha
icon: shield
order: 81
---

# Friendly Captcha

Solve Friendly Captcha (V1 and V2). *Since v1.1.0.*

## Basic usage

```ts
import { FriendlyTask } from "node-capmonster"

const client = new FriendlyTask("<api_key>")

const task = client.task({
    websiteURL: "https://example.com",
    websiteKey: "<site_key>",
    metadata: {
        apiGetLib: "https://example.com/widget.module.min.js",
    },
})

const taskId = await client.createWithTask(task)
const result = await client.joinTaskResult(taskId)

console.log(result.data.token)
```

## Request parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `websiteURL` | string | Yes | Page URL |
| `websiteKey` | string | Yes | Friendly Captcha site key |
| `metadata.apiGetLib` | string | Yes | URL of the widget JS file |
| `proxy` | ProxyConfig | No | See [Proxy & User Agent](/usage/proxy-and-user-agent/) |

## Response

| Field | Type | Description |
|-------|------|-------------|
| `data.token` | string | Put it into `input.frc-captcha-solution` (V1) or `input.frc-captcha-response` (V2) |
