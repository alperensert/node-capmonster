---
label: Complex Image
icon: multi-select
order: 88
---

# Complex Image

Solve complex image-based captchas: reCAPTCHA image grids (`class: "recaptcha"`) and recognition tasks such as rotation, grids, text and audio (`class: "recognition"`, since v1.1.0).

## Basic usage

```ts
import { ComplexImageTask } from "node-capmonster"

const client = new ComplexImageTask("<api_key>")

const task = client.task({
    class: "recaptcha",
    imageUrls: [
        "https://example.com/image1.jpg",
        "https://example.com/image2.jpg",
    ],
    metadata: {
        Task: "Select all images with buses",
        Grid: "3x3",
    },
})

const taskId = await client.createWithTask(task)
const result = await client.joinTaskResult(taskId)

console.log(result.answer)
// [true, false, true, false, false, true, false, false, true]
```

## Request parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `class` | string | Yes | `"recaptcha"`; `"funcaptcha"` is deprecated (no longer documented by CapMonster Cloud, warns) |
| `imageUrls` | string[] | One of | List of image URLs |
| `imagesBase64` | string[] | One of | List of base64-encoded images |
| `metadata.Task` | string | One of | Task description (in English) |
| `metadata.TaskDefinition` | string | One of | Technical task definition (reCAPTCHA only) |
| `metadata.Grid` | string | No | Grid size (e.g. `"3x3"`, `"4x4"`) |

!!!info
You must provide at least one of `imageUrls` or `imagesBase64`, and at least one of `metadata.Task` or `metadata.TaskDefinition`.
!!!

## Response

| Field | Type | Description |
|-------|------|-------------|
| `answer` | boolean[] | Array of booleans — `true` = click that image position |

## Recognition tasks

*Since v1.1.0.*

```ts
const task = client.task({
    class: "recognition",
    imagesBase64: [img1, img2, img3, img4, img5, img6, img7, img8, img9],
    metadata: {
        Task: "bls_3x3",
        TaskArgument: "123",
    },
})

const taskId = await client.createWithTask(task)
// The answer type depends on the task; pass it to getTaskResult/joinTaskResult
const result = await client.joinTaskResult<boolean[]>(taskId)
```

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `class` | string | Yes | `"recognition"` |
| `imageUrls` / `imagesBase64` | string[] | One of | Images (base64 audio for `bills_audio`) |
| `metadata.Task` | string | Yes | `oocl_rotate_new`, `oocl_rotate_double_new`, `betpunch_3x3_rotate`, `baidu`, `bls_3x3`, `shein`, `bills_audio`, `dli`, `MathSum`, `portugal_text_find_icon` |
| `metadata.TaskArgument` | string | For some | Required for `bls_3x3` and `portugal_text_find_icon` |
| `metadata.PayloadType` | string | No | Set to `"Audio"` automatically for `bills_audio` |

`createWithTask` throws a `CapmonsterError` (`ERROR_INVALID_TASK_DATA`) when a task that needs `TaskArgument` is given without it. The old task name `"bls"` is still sent as it is, with a deprecation warning; use `"bls_3x3"`.

The response has `answer` (its type depends on the task: booleans, numbers, coordinates or text) and, for some tasks, `metadata` such as `{"AnswerType": "Text"}`.
