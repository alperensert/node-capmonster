---
label: Altcha
icon: shield
order: 86
---

# Altcha

Solve Altcha challenges. *Changed in v1.1.0:* pass `metadata`; without it the old `AltchaTask` request is sent with a deprecation warning.

## Basic usage

```ts
import { AltchaTask } from "node-capmonster"

const client = new AltchaTask("<api_key>")

const task = client.task({
    websiteURL: "https://example.com",
    websiteKey: "",
    metadata: {
        challenge: "<challenge>",
        iterations: "<maxnumber>",
        salt: "<salt>",
        signature: "<signature>",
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
| `websiteKey` | string | Yes | Altcha key; may be an empty string |
| `metadata.challenge` | string | Yes | Challenge identifier from the site |
| `metadata.iterations` | string | Yes | Number of iterations (`maxnumber`) |
| `metadata.salt` | string | Yes | Salt from the site |
| `metadata.signature` | string | Yes | Signature of the request |
| `proxy` | ProxyConfig | No | See [Proxy & User Agent](/usage/proxy-and-user-agent/) |

## Response

| Field | Type | Description |
|-------|------|-------------|
| `data.token` | string | Solution token |
| `data.number` | number | The solved number |
