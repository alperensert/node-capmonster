---
label: TenDI
icon: shield-lock
order: 89
---

# TenDI

Solve TenDI captcha challenges.

## Basic usage

```ts
import { TenDITask } from "node-capmonster"

const client = new TenDITask("<api_key>")

const task = client.task({
    websiteURL: "https://example.com",
    websiteKey: "<site_key>",
})

const taskId = await client.createWithTask(task)
const result = await client.joinTaskResult(taskId)

console.log(result.data)    // { randstr, ticket }
console.log(result.headers)
```

## Request parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `websiteURL` | string | Yes | Page URL |
| `websiteKey` | string | Yes | TenDI site key (`captchaAppId`) |
| `metadata.captchaUrl` | string | No | Link to the captcha script (`TCaptcha.js`, `TCaptcha-global.js`, ...). *Since v1.1.0* |
| `metadata.aidEncrypted` | string | No | The Aid value from the target site. *Since v1.1.0* |
| `proxy` | ProxyConfig | No | Per-task proxy only; the global proxy isn't used for TenDI. *Since v1.1.0* |
