---
label: FengkongCloud
icon: shield
order: 77
---

# FengkongCloud

Solve FengkongCloud captchas. This task doesn't use a proxy. *Since v1.1.0.*

## Basic usage

```ts
import { FengkongCloudTask } from "node-capmonster"

const client = new FengkongCloudTask("<api_key>")

const task = client.task({
    websiteURL: "https://example.com",
    websiteKey: "<appid>",
    metadata: {
        apiJsUrl: "https://castatic.fengkongcloud.com/.../smcp.min.js",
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
| `websiteKey` | string | Yes | The `appid` of the captcha's /conf request |
| `metadata.apiJsUrl` | string | No | Full URL of smcp.min.js |

## Response

| Field | Type | Description |
|-------|------|-------------|
| `data.token` | string | Solution token |
