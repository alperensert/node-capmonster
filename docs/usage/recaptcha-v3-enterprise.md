---
label: ReCaptcha v3 Enterprise
icon: shield-check
order: 87
---

# ReCaptcha v3 Enterprise

Solve Google reCAPTCHA v3 Enterprise. This task doesn't use a proxy. *Since v1.1.0.*

## Basic usage

```ts
import { RecaptchaV3EnterpriseTask } from "node-capmonster"

const client = new RecaptchaV3EnterpriseTask("<api_key>")

const task = client.task({
    websiteURL: "https://example.com",
    websiteKey: "<site_key>",
    minScore: 0.7,
    pageAction: "login",
})

const taskId = await client.createWithTask(task)
const result = await client.joinTaskResult(taskId)

console.log(result.gRecaptchaResponse)
```

## Request parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `websiteURL` | string | Yes | Page URL |
| `websiteKey` | string | Yes | reCAPTCHA site key |
| `minScore` | number | No | Minimum score, from 0.1 to 0.9 |
| `pageAction` | string | No | Widget action, e.g. `grecaptcha.enterprise.execute(key, {action: 'login'})` |

## Response

| Field | Type | Description |
|-------|------|-------------|
| `gRecaptchaResponse` | string | Token to submit with the form |
| `userAgent` | string? | For some sites, the User-Agent to confirm the token with |
