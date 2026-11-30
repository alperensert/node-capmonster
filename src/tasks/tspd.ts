import {
    ITask,
    ITaskSolution,
    ProxyConfig,
    UAProxy,
    warnOnce,
    warnProxyRequired,
} from "../capmonster"

export class TSPDTask extends UAProxy {
    /**
     * Initialize a new TSPDTask for handling TSPD captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link ITSPDTaskRequest}
     * @returns Only the task you created {@link ITSPDTaskRequest}
     */
    public task = (
        task: Omit<ITSPDTaskRequest, "type" | "class"> & { proxy?: ProxyConfig }
    ) => task

    /**
     * Creates a TSPD task for solving
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<ITSPDTaskRequest, "type" | "class"> & { proxy?: ProxyConfig }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        if (!rest.metadata)
            warnOnce(
                "TSPDTask without metadata sends the old TSPDTask request, which CapMonster Cloud no longer documents. Pass metadata (tspdCookie, htmlPageBase64); the old form will be removed in 2.0."
            )
        const data: ITSPDTaskRequest = rest.metadata
            ? { type: "CustomTask", class: "tspd", ...rest }
            : { type: "TSPDTask", ...rest }
        const [proxyData, hasProxy] = rest.metadata
            ? this.isProxyTask(data, proxy)
            : this.isLegacyProxyTask(data, proxy)
        if (rest.metadata && !hasProxy) warnProxyRequired("TSPDTask")
        const [userAgentData] = this.isUserAgentTask(proxyData)
        return await this._createTask(userAgentData)
    }

    /**
     * Get task result
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns Returns the solution if captcha is solved, otherwise null
     * @also see {@link joinTaskResult}
     */
    public getTaskResult = async (taskId: number) =>
        this._getTaskResult<ITSPDTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<ITSPDTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<ITSPDTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<ITSPDTaskResponse>(taskId, timeout)
}

interface ITSPDTaskRequestMetadata {
    /**
     * Cookies obtained on the TSPD challenge page
     */
    tspdCookie: string
    /**
     * The whole TSPD challenge page, encoded in base64
     */
    htmlPageBase64: string
}

interface ITSPDTaskRequest extends ITask {
    type: "CustomTask" | "TSPDTask" | "TSPDTaskProxyless"
    class?: "tspd"
    /**
     * Address of the page where the captcha is solved
     */
    websiteURL: string
    /**
     * TSPD website key
     * @deprecated since v1.1.0, the API doesn't take it. Pass `metadata` instead; will be removed in 2.0.
     */
    websiteKey?: string
    /**
     * TSPD challenge data. A proxy is required with it. Without it, the old
     * `TSPDTask` request is sent (deprecated, will be removed in 2.0).
     * @see {@link ITSPDTaskRequestMetadata}
     * @since v1.1.0
     */
    metadata?: ITSPDTaskRequestMetadata
}

interface ITSPDTaskResponse extends ITaskSolution {
    /**
     * Cookies to set, keyed by domain. Returned for the documented (metadata) form.
     * @since v1.1.0
     */
    Domains?: Record<string, { Cookies: Record<string, string> }>
}
