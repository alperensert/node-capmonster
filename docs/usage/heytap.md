---
label: HeyTap
icon: shield
order: 76
---

# HeyTap

Solve HeyTap captchas. This task doesn't use a proxy. *Since v1.1.0.*

## Basic usage

```ts
import { HeyTapTask } from "node-capmonster"

const client = new HeyTapTask("<api_key>")

const task = client.task({
    websiteURL: "https://example.com",
    websiteKey: "<ak>",
    metadata: {
        apiServer: "captcha-sec.heytapmobi.com",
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
| `websiteKey` | string | Yes | The `ak` parameter of the captcha API request |
| `metadata.apiServer` | string | No | API server domain without https://, if not the default |

## Response

| Field | Type | Description |
|-------|------|-------------|
| `data.token` | string | Solution token |
