---
label: ARCaptcha
icon: shield
order: 75
---

# ARCaptcha

Solve ARCaptcha. This task doesn't use a proxy. *Since v1.1.0.*

## Basic usage

```ts
import { ARCaptchaTask } from "node-capmonster"

const client = new ARCaptchaTask("<api_key>")

const task = client.task({
    websiteURL: "https://example.com",
    websiteKey: "<site_key>",
    isInvisible: false,
})

const taskId = await client.createWithTask(task)
const result = await client.joinTaskResult(taskId)

console.log(result.token)
```

## Request parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `websiteURL` | string | Yes | Page URL |
| `websiteKey` | string | Yes | The `site_key` of the widget |
| `isInvisible` | boolean | No | `true` for the invisible captcha |

## Response

| Field | Type | Description |
|-------|------|-------------|
| `token` | string | Solution token |
