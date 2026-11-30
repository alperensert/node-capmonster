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
import { CastleTask, RecaptchaClickTask, TemuTask } from "../../src"
import { resetWarnings } from "../../src/capmonster"

let warn: ReturnType<typeof spyOn>

beforeEach(() => {
    resetWarnings()
    warn = spyOn(console, "warn").mockImplementation(() => undefined)
})

afterEach(() => {
    warn.mockRestore()
})

const tasks = [
    { Class: RecaptchaClickTask, type: "RecaptchaClickTaskProxyless" },
    { Class: CastleTask, type: "CastleTaskProxyless" },
    { Class: TemuTask, type: "CustomTask" },
] as const

describe("Deprecated tasks - Unit", () => {
    for (const { Class, type } of tasks) {
        test(`${Class.name} warns and sends the same request`, async () => {
            const client = new Class("key")
            const mockPost = jest.fn()
            mockPost.mockResolvedValue({ data: { errorId: 0, taskId: 1 } })
            ;(client as any).request = { post: mockPost }
            await client.createWithTask({
                websiteURL: "https://example.com",
                websiteKey: "site-key",
            })
            expect(mockPost.mock.calls[0][1].task.type).toBe(type)
            expect(warn).toHaveBeenCalledTimes(1)
            expect(warn.mock.calls[0][0]).toContain("deprecated")
        })
    }

    test("TemuTask sends metadata.cookie", async () => {
        const client = new TemuTask("key")
        const mockPost = jest.fn()
        mockPost.mockResolvedValue({ data: { errorId: 0, taskId: 1 } })
        ;(client as any).request = { post: mockPost }
        await client.createWithTask({
            websiteURL: "https://example.com",
            websiteKey: "site-key",
            metadata: { cookie: "a=b" },
        })
        expect(mockPost.mock.calls[0][1].task.metadata).toEqual({
            cookie: "a=b",
        })
    })
})
