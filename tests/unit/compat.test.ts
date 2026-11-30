/* eslint-disable @typescript-eslint/no-explicit-any */
// Calls written against the 1.0 types must still compile and send the same
// request. Only documented task types lose the 1.0 "Proxyless" suffix.
import { describe, test, expect, beforeEach, afterEach, spyOn } from "bun:test"
import {
    AltchaTask,
    ComplexImageTask,
    DataDomeTask,
    HuntTask,
    ImpervaTask,
    RecaptchaV2Task,
    TenDITask,
    TSPDTask,
    TurnstileTask,
    TurnstileWaitroomTask,
} from "../../src"
import { resetWarnings } from "../../src/capmonster"

const proxy = {
    proxyType: "http",
    proxyAddress: "1.2.3.4",
    proxyPort: 8080,
} as const

const capture = (client: object) => {
    const sent: any[] = []
    ;(client as any).request = {
        post: async (_url: string, body: any) => {
            sent.push(body.task)
            return { data: { errorId: 0, taskId: 1 } }
        },
    }
    return sent
}

let warn: ReturnType<typeof spyOn>

beforeEach(() => {
    resetWarnings()
    warn = spyOn(console, "warn").mockImplementation(() => undefined)
})

afterEach(() => {
    warn.mockRestore()
})

describe("1.0 call forms", () => {
    test("RecaptchaV2Task task() + createWithTask()", async () => {
        const client = new RecaptchaV2Task("key")
        const sent = capture(client)
        const task = client.task({
            websiteURL: "https://example.com",
            websiteKey: "key",
            proxy,
        })
        await client.createWithTask(task)
        expect(sent[0]).toEqual({
            type: "RecaptchaV2Task",
            websiteURL: "https://example.com",
            websiteKey: "key",
            ...proxy,
        })
    })

    test("AltchaTask, HuntTask, TSPDTask and Waitroom with websiteKey", async () => {
        const base = { websiteURL: "https://example.com", websiteKey: "key" }
        const altcha = new AltchaTask("key")
        const hunt = new HuntTask("key")
        const tspd = new TSPDTask("key")
        const waitroom = new TurnstileWaitroomTask("key")
        const sent = [altcha, hunt, tspd, waitroom].map(capture)
        await altcha.createWithTask(altcha.task(base))
        await hunt.createWithTask(hunt.task(base))
        await tspd.createWithTask(tspd.task(base))
        await waitroom.createWithTask(waitroom.task(base))
        expect(sent.map((s) => s[0].type)).toEqual([
            "AltchaTaskProxyless",
            "HuntTaskProxyless",
            "TSPDTaskProxyless",
            "TurnstileWaitroomTaskProxyless",
        ])
        expect(sent.every((s) => s[0].websiteKey === "key")).toBe(true)
    })

    test("ImpervaTask and DataDomeTask with the 1.0 metadata", async () => {
        const imperva = new ImpervaTask("key")
        const datadome = new DataDomeTask("key")
        const [a, b] = [imperva, datadome].map(capture)
        await imperva.createWithTask({
            websiteURL: "https://example.com",
            metadata: {
                incapsulaScriptUrl: "s",
                incapsulaCookies: "c",
                reese84UrlEndpoint: "r",
            },
            proxy,
        })
        await datadome.createWithTask({
            websiteURL: "https://example.com",
            metadata: { captchaUrl: "c", datadomeCookie: "d" },
            proxy,
        })
        expect(a[0].metadata.reese84UrlEndpoint).toBe("r")
        expect(b[0].class).toBe("DataDome")
    })

    test("TenDITask without proxy or metadata", async () => {
        const client = new TenDITask("key")
        const sent = capture(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "189123456",
        })
        expect(sent[0]).toEqual({
            type: "CustomTask",
            class: "TenDI",
            websiteURL: "https://example.com",
            websiteKey: "189123456",
        })
    })

    test("ComplexImageTask recaptcha and its boolean answer", async () => {
        const client = new ComplexImageTask("key")
        const sent = capture(client)
        await client.createWithTask({
            class: "recaptcha",
            imageUrls: ["https://example.com/1.png"],
            metadata: { Task: "Click on traffic lights", Grid: "3x3" },
        })
        expect(sent[0].class).toBe("recaptcha")
        ;(client as any).request = {
            post: async () => ({
                data: {
                    errorId: 0,
                    status: "ready",
                    solution: { answer: [true, false] },
                },
            }),
        }
        const solution = await client.joinTaskResult(1)
        const answer: boolean[] = solution.answer
        expect(answer).toEqual([true, false])
    })

    test("TurnstileTask cf_clearance", async () => {
        const client = new TurnstileTask("key")
        const sent = capture(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "key",
            cloudflareTaskType: "cf_clearance",
            htmlPageBase64: "h",
            userAgent: "UA",
            proxy,
        })
        expect(sent[0].type).toBe("TurnstileTask")
        expect(sent[0].cloudflareTaskType).toBe("cf_clearance")
    })
})
