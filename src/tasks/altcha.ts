import {
    ITask,
    ITaskSolution,
    ProxyConfig,
    UAProxy,
    warnOnce,
} from "../capmonster"

export class AltchaTask extends UAProxy {
    /**
     * Initialize a new AltchaTask for handling Altcha captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IAltchaTaskRequest}
     * @returns Only the task you created {@link IAltchaTaskRequest}
     */
    public task = (
        task: Omit<IAltchaTaskRequest, "type" | "class"> & {
            proxy?: ProxyConfig
        }
    ) => task

    /**
     * Creates an Altcha captcha task for solving
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<IAltchaTaskRequest, "type" | "class"> & {
            proxy?: ProxyConfig
        }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        if (!rest.metadata)
            warnOnce(
                "AltchaTask without metadata sends the old AltchaTask request, which CapMonster Cloud no longer documents. Pass metadata (challenge, iterations, salt, signature); the old form will be removed in 2.0."
            )
        const data: IAltchaTaskRequest = rest.metadata
            ? { type: "CustomTask", class: "altcha", ...rest }
            : { type: "AltchaTask", ...rest }
        const [proxyData] = rest.metadata
            ? this.isProxyTask(data, proxy)
            : this.isLegacyProxyTask(data, proxy)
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
        this._getTaskResult<IAltchaTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IAltchaTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IAltchaTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IAltchaTaskResponse>(taskId, timeout)
}

interface IAltchaTaskRequestMetadata {
    /**
     * Unique task identifier obtained from the website
     */
    challenge: string
    /**
     * Number of iterations (the "maxnumber" value)
     */
    iterations: string
    /**
     * Salt obtained from the site, used for hash generation
     */
    salt: string
    /**
     * Digital signature of the request
     */
    signature: string
}

interface IAltchaTaskRequest extends ITask {
    type: "CustomTask" | "AltchaTask" | "AltchaTaskProxyless"
    class?: "altcha"
    /**
     * Address of the page where the captcha is solved
     */
    websiteURL: string
    /**
     * Altcha website key. The API expects it, and it may be an empty string.
     */
    websiteKey: string
    /**
     * Altcha challenge data. Without it, the old `AltchaTask` request is sent
     * (deprecated since v1.1.0, will be removed in 2.0).
     * @see {@link IAltchaTaskRequestMetadata}
     * @since v1.1.0
     */
    metadata?: IAltchaTaskRequestMetadata
}

interface IAltchaTaskResponse extends ITaskSolution {
    /**
     * Returned for the documented (metadata) form
     * @since v1.1.0
     */
    data?: {
        token: string
        number: number
    }
}
