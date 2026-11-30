---
label: Welcome
icon: home
order: 100
---

# node-capmonster

[Capmonster.cloud](https://capmonster.cloud) module for Node.js — at least 2x cheaper, up to 30x faster than manual recognition services.

---

## Supported captcha types

- [ReCaptcha v2](/usage/recaptcha-v2/)
- [ReCaptcha v2 Enterprise](/usage/recaptcha-v2-enterprise/)
- [ReCaptcha v3](/usage/recaptcha-v3/)
- [FunCaptcha](/usage/funcaptcha/)
- [GeeTest](/usage/geetest/)
- [Turnstile & Cloudflare Challenge](/usage/turnstile/)
- [Image to Text](/usage/image-to-text/)
- [AWS WAF](/usage/aws-waf/)
- [Binance](/usage/binance/)
- [Data Dome](/usage/data-dome/)
- [Imperva (Incapsula)](/usage/imperva/)
- [TenDI](/usage/tendi/)
- [Complex Image](/usage/complex-image/) (reCAPTCHA grids and recognition tasks)
- [ReCaptcha v3 Enterprise](/usage/recaptcha-v3-enterprise/)
- [Altcha](/usage/altcha/)
- [Hunt](/usage/hunt/)
- [TSPD](/usage/tspd/)
- [Cloudflare Waiting Room](/usage/turnstile-waitroom/)
- [Alibaba (Aliyun)](/usage/alibaba/)
- [Friendly Captcha](/usage/friendly/)
- [Proton](/usage/proton/)
- [FengkongCloud](/usage/fengkongcloud/)
- [HeyTap](/usage/heytap/)
- [ARCaptcha](/usage/arcaptcha/)

`BasiliskTask`, `MtCaptchaTask`, `ProsopoTask` and `YidunTask` are also available; `RecaptchaClickTask`, `CastleTask` and `TemuTask` are deprecated (no longer in the CapMonster Cloud docs) and will be removed in 2.0.

## What's new in 1.1

- New tasks: Alibaba, Friendly Captcha, FengkongCloud, ARCaptcha, HeyTap, Proton, reCAPTCHA v3 Enterprise, and Complex Image recognition tasks.
- Task cost: `getTaskResultDetailed` and `joinTaskResultDetailed` return the status, solution and `cost`.
- Altcha, Hunt, TSPD and the Cloudflare waiting room send the requests the current API documents when you pass their new fields; the old forms still work, with a deprecation warning.
- Basilisk and MTCaptcha send the documented task types, and documented task types no longer get a `Proxyless` suffix (deprecated forms keep the 1.0 request).
- New fields: TenDI `metadata` and proxy, DataDome `datadomeVersion`, reCAPTCHA v2 Enterprise `minScore`, Yidun Enterprise fields, MTCaptcha `pageAction` and `isInvisible`.

---

## Quick example

```ts
import { RecaptchaV2Task } from "node-capmonster"

const client = new RecaptchaV2Task("<api_key>")

const task = client.task({
    websiteURL: "https://example.com",
    websiteKey: "<site_key>",
})

const taskId = await client.createWithTask(task)
const result = await client.joinTaskResult(taskId)

console.log(result.gRecaptchaResponse)
```
