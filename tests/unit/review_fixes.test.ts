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
    CapmonsterError,
    ComplexImageTask,
    HuntTask,
    RecaptchaV2EnterpriseTask,
    TenDITask,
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

describe("1.0 behaviour kept", () => {
    test("old HuntTask form with a per-task proxy has no suffix", async () => {
        const client = new HuntTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "k",
            proxy,
        })
        expect(sentTask(mockPost).type).toBe("HuntTask")
    })

    test("HuntTask accepts an empty websiteKey like 1.0", async () => {
        const client = new HuntTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "",
        })
        expect(sentTask(mockPost)).toEqual({
            type: "HuntTaskProxyless",
            websiteURL: "https://example.com",
            websiteKey: "",
        })
    })

    test("TenDITask ignores the global proxy like 1.0", async () => {
        const client = new TenDITask("key")
        const mockPost = mockClient(client)
        client.setGlobalProxy(proxy)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "189123456",
        })
        expect(sentTask(mockPost).proxyType).toBeUndefined()
    })

    test("RecaptchaV2EnterpriseTask sends enterprisePayload as given", async () => {
        const client = new RecaptchaV2EnterpriseTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "k",
            enterprisePayload: { s: "value" },
        })
        expect(sentTask(mockPost).enterprisePayload).toEqual({ s: "value" })
    })
})

describe("Input checks", () => {
    test("AlibabaTask without metadata throws CapmonsterError", async () => {
        const client = new AlibabaTask("key")
        await expect(
            client.createWithTask({ websiteURL: "https://example.com" } as any)
        ).rejects.toBeInstanceOf(CapmonsterError)
    })

    test("recognition without metadata.Task throws CapmonsterError", async () => {
        const client = new ComplexImageTask("key")
        await expect(
            client.createWithTask({
                class: "recognition",
                imagesBase64: ["a"],
            } as any)
        ).rejects.toBeInstanceOf(CapmonsterError)
    })

    test("Waitroom with htmlPageBase64 warns without userAgent", async () => {
        const client = new TurnstileWaitroomTask("key")
        mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "k",
            htmlPageBase64: "PGh0bWw+",
            proxy,
        })
        expect(warn).toHaveBeenCalledTimes(1)
        expect(warn.mock.calls[0][0]).toContain("userAgent")
    })

    test("Waitroom takes the client's user agent", async () => {
        const client = new TurnstileWaitroomTask("key")
        mockClient(client)
        client.setUserAgent("UA")
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "k",
            htmlPageBase64: "PGh0bWw+",
            proxy,
        })
        expect(warn).not.toHaveBeenCalled()
    })
})
