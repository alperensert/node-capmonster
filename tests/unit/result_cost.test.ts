/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, test, expect, beforeEach, jest } from "bun:test"
import { RecaptchaV2Task, ImpervaTask } from "../../src"

describe("Task result with cost - Unit", () => {
    let client: RecaptchaV2Task
    let mockPost: ReturnType<typeof jest.fn>

    beforeEach(() => {
        client = new RecaptchaV2Task("test-api-key")
        mockPost = jest.fn()
        ;(client as any).request = { post: mockPost }
        ;(client as any).timer = () => Promise.resolve()
    })

    test("getTaskResultDetailed returns status, solution and cost", async () => {
        mockPost.mockResolvedValueOnce({
            data: {
                errorId: 0,
                status: "ready",
                solution: { gRecaptchaResponse: "token" },
                cost: 0.0006,
            },
        })
        const result = await client.getTaskResultDetailed(1)
        expect(result).toEqual({
            status: "ready",
            solution: { gRecaptchaResponse: "token" },
            cost: 0.0006,
        })
    })

    test("getTaskResultDetailed returns null solution while processing", async () => {
        mockPost.mockResolvedValueOnce({
            data: { errorId: 0, status: "processing" },
        })
        const result = await client.getTaskResultDetailed(1)
        expect(result.status).toBe("processing")
        expect(result.solution).toBeNull()
        expect(result.cost).toBeUndefined()
    })

    test("joinTaskResultDetailed waits for the solution and returns cost", async () => {
        mockPost
            .mockResolvedValueOnce({
                data: { errorId: 0, status: "processing" },
            })
            .mockResolvedValueOnce({
                data: {
                    errorId: 0,
                    status: "ready",
                    solution: { gRecaptchaResponse: "token" },
                    cost: 0.0006,
                },
            })
        const result = await client.joinTaskResultDetailed(1)
        expect(result.solution.gRecaptchaResponse).toBe("token")
        expect(result.cost).toBe(0.0006)
        expect(mockPost).toHaveBeenCalledTimes(2)
    })

    test("getTaskResult still returns only the solution", async () => {
        mockPost.mockResolvedValueOnce({
            data: {
                errorId: 0,
                status: "ready",
                solution: { gRecaptchaResponse: "token" },
                cost: 0.0006,
            },
        })
        const result = await client.getTaskResult(1)
        expect(result).toEqual({ gRecaptchaResponse: "token" })
    })

    test("joinTaskResult still returns only the solution", async () => {
        mockPost.mockResolvedValueOnce({
            data: {
                errorId: 0,
                status: "ready",
                solution: { gRecaptchaResponse: "token" },
                cost: 0.0006,
            },
        })
        const result = await client.joinTaskResult(1)
        expect(result).toEqual({ gRecaptchaResponse: "token" })
    })

    test("detailed methods exist on other task classes", async () => {
        const imperva = new ImpervaTask("test-api-key")
        ;(imperva as any).request = { post: mockPost }
        mockPost.mockResolvedValueOnce({
            data: {
                errorId: 0,
                status: "ready",
                solution: { domains: {} },
                cost: 0.002,
            },
        })
        const result = await imperva.getTaskResultDetailed(1)
        expect(result.cost).toBe(0.002)
    })
})
