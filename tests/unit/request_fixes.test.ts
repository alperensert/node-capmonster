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
    AltchaTask,
    BasiliskTask,
    CapmonsterError,
    HuntTask,
    MtCaptchaTask,
    TSPDTask,
    TurnstileWaitroomTask,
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

describe("AltchaTask - Unit", () => {
    const metadata = {
        challenge: "c",
        iterations: "5000",
        salt: "s",
        signature: "sig",
    }

    test("metadata sends CustomTask with altcha class", async () => {
        const client = new AltchaTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "",
            metadata,
        })
        expect(sentTask(mockPost)).toEqual({
            type: "CustomTask",
            class: "altcha",
            websiteURL: "https://example.com",
            websiteKey: "",
            metadata,
        })
        expect(warn).not.toHaveBeenCalled()
    })

    test("old form sends the old request and warns", async () => {
        const client = new AltchaTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "site-key",
        })
        expect(sentTask(mockPost)).toEqual({
            type: "AltchaTaskProxyless",
            websiteURL: "https://example.com",
            websiteKey: "site-key",
        })
        expect(warn).toHaveBeenCalledTimes(1)
    })

    test("the deprecation warning is shown once", async () => {
        const client = new AltchaTask("key")
        mockClient(client)
        const task = { websiteURL: "https://example.com", websiteKey: "k" }
        await client.createWithTask(task)
        await client.createWithTask(task)
        expect(warn).toHaveBeenCalledTimes(1)
    })
})

describe("BasiliskTask - Unit", () => {
    test("sends CustomTask with Basilisk class", async () => {
        const client = new BasiliskTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "site-key",
            proxy,
        })
        expect(sentTask(mockPost)).toEqual({
            type: "CustomTask",
            class: "Basilisk",
            websiteURL: "https://example.com",
            websiteKey: "site-key",
            ...proxy,
        })
    })
})

describe("MtCaptchaTask - Unit", () => {
    test("sends MTCaptchaTask with the new fields", async () => {
        const client = new MtCaptchaTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "site-key",
            pageAction: "login",
            isInvisible: true,
        })
        expect(sentTask(mockPost)).toEqual({
            type: "MTCaptchaTask",
            websiteURL: "https://example.com",
            websiteKey: "site-key",
            pageAction: "login",
            isInvisible: true,
        })
    })
})

describe("TSPDTask - Unit", () => {
    const metadata = { tspdCookie: "TS0=1", htmlPageBase64: "PGh0bWw+" }

    test("metadata sends CustomTask with tspd class", async () => {
        const client = new TSPDTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            metadata,
            proxy,
        })
        expect(sentTask(mockPost)).toEqual({
            type: "CustomTask",
            class: "tspd",
            websiteURL: "https://example.com",
            metadata,
            ...proxy,
        })
        expect(warn).not.toHaveBeenCalled()
    })

    test("metadata without proxy warns", async () => {
        const client = new TSPDTask("key")
        mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            metadata,
        })
        expect(warn).toHaveBeenCalledTimes(1)
        expect(warn.mock.calls[0][0]).toContain("requires a proxy")
    })

    test("old form sends the old request and warns", async () => {
        const client = new TSPDTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "site-key",
        })
        expect(sentTask(mockPost).type).toBe("TSPDTaskProxyless")
        expect(warn.mock.calls[0][0]).toContain("removed in 2.0")
    })
})

describe("TurnstileWaitroomTask - Unit", () => {
    test("htmlPageBase64 sends TurnstileTask with wait_room", async () => {
        const client = new TurnstileWaitroomTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "xxx",
            htmlPageBase64: "PGh0bWw+",
            userAgent: "UA",
            proxy,
        })
        expect(sentTask(mockPost)).toEqual({
            type: "TurnstileTask",
            cloudflareTaskType: "wait_room",
            websiteURL: "https://example.com",
            websiteKey: "xxx",
            htmlPageBase64: "PGh0bWw+",
            userAgent: "UA",
            ...proxy,
        })
        expect(warn).not.toHaveBeenCalled()
    })

    test("htmlPageBase64 without proxy warns", async () => {
        const client = new TurnstileWaitroomTask("key")
        mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "xxx",
            htmlPageBase64: "PGh0bWw+",
        })
        expect(warn.mock.calls[0][0]).toContain("requires a proxy")
    })

    test("old form sends the old request and warns", async () => {
        const client = new TurnstileWaitroomTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "xxx",
        })
        expect(sentTask(mockPost)).toEqual({
            type: "TurnstileWaitroomTaskProxyless",
            websiteURL: "https://example.com",
            websiteKey: "xxx",
        })
        expect(warn).toHaveBeenCalledTimes(1)
    })
})

describe("HuntTask - Unit", () => {
    const apiGetLib = "https://example.com/hd-api/external/apps/abc/api.js"

    test("metadata sends CustomTask with HUNT class", async () => {
        const client = new HuntTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            metadata: { apiGetLib, data: "META_TOKEN" },
            proxy,
        })
        expect(sentTask(mockPost)).toEqual({
            type: "CustomTask",
            class: "HUNT",
            websiteURL: "https://example.com",
            metadata: { apiGetLib, data: "META_TOKEN" },
            ...proxy,
        })
        expect(warn).not.toHaveBeenCalled()
    })

    test("metadata drops the deprecated websiteKey", async () => {
        const client = new HuntTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "site-key",
            metadata: { apiGetLib },
            proxy,
        })
        expect(sentTask(mockPost).websiteKey).toBeUndefined()
    })

    test("metadata without proxy throws", async () => {
        const client = new HuntTask("key")
        const mockPost = mockClient(client)
        await expect(
            client.createWithTask({
                websiteURL: "https://example.com",
                metadata: { apiGetLib },
            })
        ).rejects.toBeInstanceOf(CapmonsterError)
        expect(mockPost).not.toHaveBeenCalled()
    })

    test("data and widgetUrl together throw", async () => {
        const client = new HuntTask("key")
        await expect(
            client.createWithTask({
                websiteURL: "https://example.com",
                metadata: { apiGetLib, data: "t", widgetUrl: "https://w" },
                proxy,
            })
        ).rejects.toThrow("not both")
    })

    test("neither metadata nor websiteKey throws", async () => {
        const client = new HuntTask("key")
        await expect(
            client.createWithTask({ websiteURL: "https://example.com" })
        ).rejects.toBeInstanceOf(CapmonsterError)
    })

    test("old form sends the old request and warns", async () => {
        const client = new HuntTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "site-key",
        })
        expect(sentTask(mockPost)).toEqual({
            type: "HuntTaskProxyless",
            websiteURL: "https://example.com",
            websiteKey: "site-key",
        })
        expect(warn).toHaveBeenCalledTimes(1)
    })
})
