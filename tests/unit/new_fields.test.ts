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
    DataDomeTask,
    FuncaptchaTask,
    GeeTestTask,
    ImpervaTask,
    RecaptchaV2EnterpriseTask,
    TenDITask,
    YidunTask,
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

describe("ImpervaTask - new fields", () => {
    test("reese84UrlEndpoint is optional", async () => {
        const client = new ImpervaTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            metadata: {
                incapsulaScriptUrl: "_Incapsula_Resource?SWJIYLWA=1",
                incapsulaCookies: "visid_incap=abc",
            },
            proxy,
        })
        expect(sentTask(mockPost).metadata.reese84UrlEndpoint).toBeUndefined()
        expect(warn).not.toHaveBeenCalled()
    })

    test("warns without proxy", async () => {
        const client = new ImpervaTask("key")
        mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            metadata: {
                incapsulaScriptUrl: "_Incapsula_Resource?SWJIYLWA=1",
                incapsulaCookies: "visid_incap=abc",
            },
        })
        expect(warn.mock.calls[0][0]).toContain("requires a proxy")
    })
})

describe("DataDomeTask - new fields", () => {
    test("sends datadomeVersion", async () => {
        const client = new DataDomeTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            metadata: {
                captchaUrl: "https://geo.captcha-delivery.com/captcha/",
                datadomeCookie: "datadome=abc",
                datadomeVersion: "new",
            },
            proxy,
        })
        expect(sentTask(mockPost).metadata.datadomeVersion).toBe("new")
        expect(warn).not.toHaveBeenCalled()
    })

    test("warns without proxy", async () => {
        const client = new DataDomeTask("key")
        mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            metadata: {
                captchaUrl: "https://geo.captcha-delivery.com/captcha/",
                datadomeCookie: "datadome=abc",
            },
        })
        expect(warn.mock.calls[0][0]).toContain("requires a proxy")
    })
})

describe("TenDITask - new fields", () => {
    test("sends metadata and proxy", async () => {
        const client = new TenDITask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "189123456",
            metadata: {
                captchaUrl:
                    "https://global.captcha.gtimg.com/TCaptcha-global.js",
                aidEncrypted: "HHuVfL451oAYXSwVa87xnU4QHER9ufsP",
            },
            proxy,
        })
        expect(sentTask(mockPost)).toEqual({
            type: "CustomTask",
            class: "TenDI",
            websiteURL: "https://example.com",
            websiteKey: "189123456",
            metadata: {
                captchaUrl:
                    "https://global.captcha.gtimg.com/TCaptcha-global.js",
                aidEncrypted: "HHuVfL451oAYXSwVa87xnU4QHER9ufsP",
            },
            ...proxy,
        })
    })

    test("old form is sent unchanged", async () => {
        const client = new TenDITask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "189123456",
        })
        expect(sentTask(mockPost)).toEqual({
            type: "CustomTask",
            class: "TenDI",
            websiteURL: "https://example.com",
            websiteKey: "189123456",
        })
    })
})

describe("RecaptchaV2EnterpriseTask - new fields", () => {
    test("sends minScore", async () => {
        const client = new RecaptchaV2EnterpriseTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "site-key",
            minScore: 0.7,
        })
        expect(sentTask(mockPost).minScore).toBe(0.7)
    })
})

describe("GeeTestTask - new fields", () => {
    test("sends version 3", async () => {
        const client = new GeeTestTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            gt: "gt",
            challenge: "challenge",
        })
        expect(sentTask(mockPost).version).toBe(3)
    })
})

describe("YidunTask - new fields", () => {
    test("sends the Enterprise fields", async () => {
        const client = new YidunTask("key")
        const mockPost = mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "captcha-id",
            yidunGetLib: "https://example.com/load.min.js",
            yidunApiServerSubdomain: "c-example.dun.163.com",
            challenge: "ch",
            hcg: "hash",
            hct: 1700000000000,
        })
        expect(sentTask(mockPost)).toEqual({
            type: "YidunTask",
            websiteURL: "https://example.com",
            websiteKey: "captcha-id",
            yidunGetLib: "https://example.com/load.min.js",
            yidunApiServerSubdomain: "c-example.dun.163.com",
            challenge: "ch",
            hcg: "hash",
            hct: 1700000000000,
        })
    })
})

describe("FuncaptchaTask - warnings", () => {
    test("warns without proxy and without websitePublicKey", async () => {
        const client = new FuncaptchaTask("key")
        mockClient(client)
        await client.createWithTask({ websiteURL: "https://example.com" })
        expect(warn).toHaveBeenCalledTimes(2)
    })

    test("doesn't warn with proxy and websitePublicKey", async () => {
        const client = new FuncaptchaTask("key")
        mockClient(client)
        await client.createWithTask({
            websiteURL: "https://example.com",
            websitePublicKey: "pk",
            proxy,
        })
        expect(warn).not.toHaveBeenCalled()
    })
})
