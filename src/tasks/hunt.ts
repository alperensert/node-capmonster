import {
    invalidTaskData,
    ITask,
    ITaskSolution,
    ProxyConfig,
    UAProxy,
    warnOnce,
} from "../capmonster"

export class HuntTask extends UAProxy {
    /**
     * Initialize a new HuntTask for handling Hunt captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IHuntTaskRequest}
     * @returns Only the task you created {@link IHuntTaskRequest}
     */
    public task = (
        task: Omit<IHuntTaskRequest, "type" | "class"> & { proxy?: ProxyConfig }
    ) => task

    /**
     * Creates a Hunt captcha task for solving.
     * With `metadata`, a proxy is required.
     * @param task {@link task}
     * @returns ID of the created task
     * @throws CapmonsterError, if `metadata` is given without a proxy,
     * or with both `data` and `widgetUrl`
     */
    public createWithTask = async (
        task: Omit<IHuntTaskRequest, "type" | "class"> & { proxy?: ProxyConfig }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        if (rest.metadata) {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { websiteKey, ...current } = rest
            if (rest.metadata.data && rest.metadata.widgetUrl)
                throw invalidTaskData(
                    "HuntTask: pass either metadata.data or metadata.widgetUrl, not both"
                )
            const [proxyData, hasProxy] = this.isProxyTask(
                { type: "CustomTask", class: "HUNT", ...current },
                proxy
            )
            if (!hasProxy)
                throw invalidTaskData(
                    "HuntTask: a proxy is required with metadata"
                )
            const [userAgentData] = this.isUserAgentTask(proxyData)
            return await this._createTask(userAgentData)
        }
        if (rest.websiteKey === undefined)
            throw invalidTaskData(
                "HuntTask: pass metadata (or the deprecated websiteKey)"
            )
        warnOnce(
            "HuntTask with websiteKey sends the old HuntTask request, which CapMonster Cloud no longer documents. Pass metadata (apiGetLib, and data or widgetUrl) with a proxy; the old form will be removed in 2.0."
        )
        const data: IHuntTaskRequest = {
            type: "HuntTask",
            ...rest,
        }
        const [proxyData] = this.isLegacyProxyTask(data, proxy)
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
        this._getTaskResult<IHuntTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IHuntTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IHuntTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IHuntTaskResponse>(taskId, timeout)
}

interface IHuntTaskRequestMetadata {
    /**
     * Full URL of the api.js script on the page
     * @example "https://example.com/hd-api/external/apps/<app-hash>/api.js"
     */
    apiGetLib: string
    /**
     * The "meta.token" value from the site's captcha error response.
     * Pass either this or {@link widgetUrl}, not both.
     */
    data?: string
    /**
     * Address of the captcha widget (iframe) page.
     * Pass either this or {@link data}, not both.
     */
    widgetUrl?: string
}

interface IHuntTaskRequest extends ITask {
    type: "CustomTask" | "HuntTask" | "HuntTaskProxyless"
    class?: "HUNT"
    /**
     * Address of the page where the captcha is solved
     */
    websiteURL: string
    /**
     * Hunt challenge data. A proxy is required with it.
     * @see {@link IHuntTaskRequestMetadata}
     * @since v1.1.0
     */
    metadata?: IHuntTaskRequestMetadata
    /**
     * Hunt website key
     * @deprecated since v1.1.0, the API doesn't take it. Pass `metadata` instead; will be removed in 2.0.
     */
    websiteKey?: string
}

interface IHuntTaskResponse extends ITaskSolution {
    /**
     * Returned for the documented (metadata) form
     * @since v1.1.0
     */
    data?: {
        token: string
    }
}
