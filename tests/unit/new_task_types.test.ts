/* eslint-disable @typescript-eslint/no-explicit-any */
import {
    describe,
    test,
    expect,
    beforeEach,
    afterEach,
    jest,
    spyOn,
} from "bun:test"
import {
    AlibabaTask,
    ARCaptchaTask,
    CapmonsterError,
    ComplexImageTask,
    FengkongCloudTask,
    FriendlyTask,
    HeyTapTask,
    ProtonTask,
    RecaptchaV3EnterpriseTask,
} from "../../src"
import { resetWarnings } from "../../src/capmonster"

const proxy = {
    proxyType: "http",
    proxyAddress: "1.2.3.4",
    proxyPort: 8080,
} as const

const mockClient = <T>(client: T) => {
    const mockPost = jest.fn()
    mockPost.mockResolvedValue({ data: { errorId: 0, taskId: 1 } })
    ;(client as any).request = { post: mockPost }
    return mockPost
}

const sentTask = (mockPost: ReturnType<typeof jest.fn>) =>
    mockPost.mock.calls[0][1].task

let warn: ReturnType<typeof spyOn>

beforeEach(() => {
    resetWarnings()
    warn = spyOn(console, "warn").mockImplementation(() => undefined)
})

afterEach(() => {
    warn.mockRestore()
})

describe("AlibabaTask - Unit", () => {
    test("sends CustomTask with alibaba class and proxy", async () => {
        const client = new AlibabaTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            metadata: { sceneId: "1ww7426c4", prefix: "abc", region: "sgp" },
            proxy,
        })
        expect(sentTask(mockPost)).toEqual({
            type: "CustomTask",
            class: "alibaba",
            websiteURL: "https://example.com",
            metadata: { sceneId: "1ww7426c4", prefix: "abc", region: "sgp" },
            ...proxy,
        })
    })

    test("punishUrl alone is enough", async () => {
        const client = new AlibabaTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            metadata: { punishUrl: "https://example.com/punish" },
        })
        expect(sentTask(mockPost).metadata).toEqual({
            punishUrl: "https://example.com/punish",
        })
    })

    test("throws without sceneId and prefix", async () => {
        const client = new AlibabaTask("key")
        const mockPost = mockClient(client)
        await expect(
            client.createWithTask({
                websiteURL: "https://example.com",
                metadata: { sceneId: "1ww7426c4" },
            })
        ).rejects.toBeInstanceOf(CapmonsterError)
        expect(mockPost).not.toHaveBeenCalled()
    })
})

describe("FriendlyTask - Unit", () => {
    test("sends CustomTask with friendly class", async () => {
        const client = new FriendlyTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "FCMG...",
            metadata: { apiGetLib: "https://example.com/widget.module.min.js" },
        })
        expect(sentTask(mockPost)).toEqual({
            type: "CustomTask",
            class: "friendly",
            websiteURL: "https://example.com",
            websiteKey: "FCMG...",
            metadata: { apiGetLib: "https://example.com/widget.module.min.js" },
        })
    })
})

describe("FengkongCloudTask - Unit", () => {
    test("sends CustomTask with fengkongcloud class", async () => {
        const client = new FengkongCloudTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "appid",
            metadata: {
                apiJsUrl: "https://castatic.fengkongcloud.com/smcp.min.js",
            },
        })
        expect(sentTask(mockPost)).toEqual({
            type: "CustomTask",
            class: "fengkongcloud",
            websiteURL: "https://example.com",
            websiteKey: "appid",
            metadata: {
                apiJsUrl: "https://castatic.fengkongcloud.com/smcp.min.js",
            },
        })
    })
})

describe("ARCaptchaTask - Unit", () => {
    test("sends ArCaptchaTask", async () => {
        const client = new ARCaptchaTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "site-key",
            isInvisible: true,
        })
        expect(sentTask(mockPost)).toEqual({
            type: "ArCaptchaTask",
            websiteURL: "https://example.com",
            websiteKey: "site-key",
            isInvisible: true,
        })
    })

    test("sends the client's user agent", async () => {
        const client = new ARCaptchaTask("key")
        const mockPost = mockClient(client)
        client.setUserAgent("UA")
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "site-key",
        })
        expect(sentTask(mockPost).userAgent).toBe("UA")
    })
})

describe("HeyTapTask - Unit", () => {
    test("sends CustomTask with heytap class", async () => {
        const client = new HeyTapTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "ak",
            metadata: { apiServer: "captcha-sec.heytapmobi.com" },
        })
        expect(sentTask(mockPost)).toEqual({
            type: "CustomTask",
            class: "heytap",
            websiteURL: "https://example.com",
            websiteKey: "ak",
            metadata: { apiServer: "captcha-sec.heytapmobi.com" },
        })
    })
})

describe("ProtonTask - Unit", () => {
    const metadata = {
        HumanVerificationToken: "token",
        pageAction: "login",
    } as const

    test("sends CustomTask with proton class and proxy", async () => {
        const client = new ProtonTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://account.proton.me",
            metadata,
            proxy,
        })
        expect(sentTask(mockPost)).toEqual({
            type: "CustomTask",
            class: "proton",
            websiteURL: "https://account.proton.me",
            metadata,
            ...proxy,
        })
    })

    test("throws without proxy", async () => {
        const client = new ProtonTask("key")
        const mockPost = mockClient(client)
        await expect(
            client.createWithTask({
                websiteURL: "https://account.proton.me",
                metadata,
            })
        ).rejects.toBeInstanceOf(CapmonsterError)
        expect(mockPost).not.toHaveBeenCalled()
    })
})

describe("RecaptchaV3EnterpriseTask - Unit", () => {
    test("sends RecaptchaV3EnterpriseTask", async () => {
        const client = new RecaptchaV3EnterpriseTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "site-key",
            minScore: 0.3,
            pageAction: "login",
        })
        expect(sentTask(mockPost)).toEqual({
            type: "RecaptchaV3EnterpriseTask",
            websiteURL: "https://example.com",
            websiteKey: "site-key",
            minScore: 0.3,
            pageAction: "login",
        })
    })
})

describe("ComplexImageTask recognition - Unit", () => {
    test("sends class recognition with TaskArgument", async () => {
        const client = new ComplexImageTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            class: "recognition",
            imagesBase64: ["a", "b"],
            metadata: { Task: "bls_3x3", TaskArgument: "123" },
        })
        expect(sentTask(mockPost)).toEqual({
            type: "ComplexImageTask",
            class: "recognition",
            imagesBase64: ["a", "b"],
            metadata: { Task: "bls_3x3", TaskArgument: "123" },
        })
        expect(warn).not.toHaveBeenCalled()
    })

    test("throws when a task needs TaskArgument", async () => {
        const client = new ComplexImageTask("key")
        const mockPost = mockClient(client)
        await expect(
            client.createWithTask({
                class: "recognition",
                imagesBase64: ["a"],
                metadata: { Task: "portugal_text_find_icon" },
            })
        ).rejects.toThrow("TaskArgument")
        expect(mockPost).not.toHaveBeenCalled()
    })

    test("bills_audio adds PayloadType Audio", async () => {
        const client = new ComplexImageTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            class: "recognition",
            imagesBase64: ["audio"],
            metadata: { Task: "bills_audio" },
        })
        expect(sentTask(mockPost).metadata).toEqual({
            Task: "bills_audio",
            PayloadType: "Audio",
        })
    })

    test("legacy bls is sent as it is and warns", async () => {
        const client = new ComplexImageTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            class: "recognition",
            imagesBase64: ["a"],
            metadata: { Task: "bls" },
        })
        expect(sentTask(mockPost).metadata).toEqual({ Task: "bls" })
        expect(warn).toHaveBeenCalledTimes(1)
    })

    test("funcaptcha class warns but is sent", async () => {
        const client = new ComplexImageTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            class: "funcaptcha",
            imagesBase64: ["a"],
            metadata: { Task: "Pick the lion" },
        })
        expect(sentTask(mockPost).class).toBe("funcaptcha")
        expect(warn).toHaveBeenCalledTimes(1)
    })

    test("recognition answer type can be given", async () => {
        const client = new ComplexImageTask("key")
        const mockPost = mockClient(client)
        mockPost.mockResolvedValueOnce({
            data: {
                errorId: 0,
                status: "ready",
                solution: {
                    answer: [6, 8, 4],
                    metadata: { AnswerType: "Text" },
                },
            },
        })
        const result = await client.getTaskResult<number[]>(1)
        expect(result?.answer).toEqual([6, 8, 4])
        expect(result?.metadata?.AnswerType).toBe("Text")
    })
})
