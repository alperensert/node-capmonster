---
label: Alibaba
icon: shield
order: 82
---

# Alibaba (Aliyun)

Solve Alibaba Cloud (Aliyun) captchas. *Since v1.1.0.*

## Basic usage

```ts
import { AlibabaTask } from "node-capmonster"

const client = new AlibabaTask("<api_key>")

const task = client.task({
    websiteURL: "https://example.com",
    metadata: {
        sceneId: "<scene_id>",
        prefix: "<prefix>",
        region: "sgp",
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
| `metadata.sceneId` | string | Yes* | Captcha scenario ID; *not needed with `punishUrl` |
| `metadata.prefix` | string | Yes* | Initialization parameter; *not needed with `punishUrl` |
| `metadata.region` | string | No | `cn` or `sgp`; decides the deviceToken format |
| `metadata.punishUrl` | string | No | Full URL of the /punish verification page |
| `metadata.cookieRequired` | boolean | No | Also return cookies in `domains` |
| `metadata.userId / userUserId / verifyType / UserCertifyId / apiGetLib` | string | No | Pass them if the site uses them |
| `proxy` | ProxyConfig | No | See [Proxy & User Agent](/usage/proxy-and-user-agent/) |

## Response

| Field | Type | Description |
|-------|------|-------------|
| `data.tokens` | string | JSON string with sceneId, certifyId, deviceToken and data |
| `domains` | object? | Cookies by domain, with `cookieRequired` or `punishUrl` |
