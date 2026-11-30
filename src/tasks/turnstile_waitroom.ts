import {
    ITask,
    ITaskSolution,
    ProxyConfig,
    UAProxy,
    warnOnce,
    warnProxyRequired,
} from "../capmonster"

export class TurnstileWaitroomTask extends UAProxy {
    /**
     * Initialize a new TurnstileWaitroomTask for handling Cloudflare Waitroom captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link ITurnstileWaitroomTaskRequest}
     * @returns Only the task you created {@link ITurnstileWaitroomTaskRequest}
     */
    public task = (
        task: Omit<
            ITurnstileWaitroomTaskRequest,
            "type" | "cloudflareTaskType"
        > & {
            proxy?: ProxyConfig
        }
    ) => task

    /**
     * Creates a Turnstile Waitroom task for solving
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<
            ITurnstileWaitroomTaskRequest,
            "type" | "cloudflareTaskType"
        > & {
            proxy?: ProxyConfig
        }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        if (!rest.htmlPageBase64)
            warnOnce(
                "TurnstileWaitroomTask without htmlPageBase64 sends the old TurnstileWaitroomTask request, which CapMonster Cloud no longer documents. Pass htmlPageBase64 (and userAgent, proxy); the old form will be removed in 2.0."
            )
        const data: ITurnstileWaitroomTaskRequest = rest.htmlPageBase64
            ? {
                  type: "TurnstileTask",
                  cloudflareTaskType: "wait_room",
                  ...rest,
              }
            : { type: "TurnstileWaitroomTask", ...rest }
        const [proxyData, hasProxy] = rest.htmlPageBase64
            ? this.isProxyTask(data, proxy)
            : this.isLegacyProxyTask(data, proxy)
        if (rest.htmlPageBase64 && !hasProxy)
            warnProxyRequired("TurnstileWaitroomTask")
        const [userAgentData] = this.isUserAgentTask(proxyData)
        if (rest.htmlPageBase64 && !userAgentData.userAgent)
            warnOnce(
                "TurnstileWaitroomTask: CapMonster Cloud requires the userAgent the page was loaded with, but none was given. The task may fail."
            )
        return await this._createTask(userAgentData)
    }

    /**
     * Get task result
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns Returns the solution if captcha is solved, otherwise null
     * @also see {@link joinTaskResult}
     */
    public getTaskResult = async (taskId: number) =>
        this._getTaskResult<ITurnstileWaitroomTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<ITurnstileWaitroomTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<ITurnstileWaitroomTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<ITurnstileWaitroomTaskResponse>(
            taskId,
            timeout
        )
}

interface ITurnstileWaitroomTaskRequest extends ITask {
    type:
        | "TurnstileTask"
        | "TurnstileWaitroomTask"
        | "TurnstileWaitroomTaskProxyless"
    cloudflareTaskType?: "wait_room"
    /**
     * Address of the page where the captcha is solved
     */
    websiteURL: string
    /**
     * Turnstile website key
     */
    websiteKey: string
    /**
     * The waiting room page, encoded in base64. A proxy and `userAgent` are
     * required with it. Without it, the old `TurnstileWaitroomTask` request is
     * sent (deprecated, will be removed in 2.0).
     * @since v1.1.0
     */
    htmlPageBase64?: string
    /**
     * Browser User-Agent used to get the page. A user agent set with
     * `setUserAgent` replaces it.
     * @since v1.1.0
     */
    userAgent?: string
}

interface ITurnstileWaitroomTaskResponse extends ITaskSolution {
    /**
     * Cloudflare clearance cookie
     * @since v1.1.0
     */
    cf_clearance?: string
}
