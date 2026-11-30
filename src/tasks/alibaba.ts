import {
    invalidTaskData,
    ITask,
    ITaskSolution,
    ProxyConfig,
    UAProxy,
} from "../capmonster"

/**
 * AlibabaTask class for handling Alibaba (Aliyun) captchas
 * @since v1.1.0
 */
export class AlibabaTask extends UAProxy {
    /**
     * Initialize a new AlibabaTask for handling Alibaba (Aliyun) captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IAlibabaTaskRequest}
     * @returns Only the task you created {@link IAlibabaTaskRequest}
     */
    public task = (
        task: Omit<IAlibabaTaskRequest, "type" | "class"> & {
            proxy?: ProxyConfig
        }
    ) => task

    /**
     * Creates an Alibaba (Aliyun) captcha task for solving.
     * @param task {@link task}
     * @returns ID of the created task
     * @throws CapmonsterError, if sceneId or prefix is missing and punishUrl isn't set
     */
    public createWithTask = async (
        task: Omit<IAlibabaTaskRequest, "type" | "class"> & {
            proxy?: ProxyConfig
        }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        if (!rest.metadata)
            throw invalidTaskData("AlibabaTask: metadata is required")
        if (
            !rest.metadata.punishUrl &&
            (!rest.metadata.sceneId || !rest.metadata.prefix)
        )
            throw invalidTaskData(
                "AlibabaTask: metadata.sceneId and metadata.prefix are required unless metadata.punishUrl is set"
            )
        const data: IAlibabaTaskRequest = {
            type: "CustomTask",
            class: "alibaba",
            ...rest,
        }
        const [proxyData] = this.isProxyTask(data, proxy)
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
        this._getTaskResult<IAlibabaTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IAlibabaTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IAlibabaTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IAlibabaTaskResponse>(taskId, timeout)
}

interface IAlibabaTaskRequestMetadata {
    /**
     * Captcha scenario identifier. Required unless {@link punishUrl} is set.
     */
    sceneId?: string
    /**
     * Captcha initialization parameter. Required unless {@link punishUrl} is set.
     */
    prefix?: string
    /**
     * User or session identifier, if the site uses it
     */
    userId?: string
    /**
     * Secondary user identifier, if the site uses it
     */
    userUserId?: string
    /**
     * Verification mechanism version, if the site uses it
     */
    verifyType?: string
    /**
     * Region that processes the captcha, e.g. "cn" or "sgp".
     * It decides the format of the returned deviceToken.
     */
    region?: string
    /**
     * Verification ID of the captcha session, if the site uses it
     */
    UserCertifyId?: string
    /**
     * Link to the captcha JS library, if the site uses a custom one
     */
    apiGetLib?: string
    /**
     * Full URL of the /punish verification page
     */
    punishUrl?: string
    /**
     * Also return the site's cookies (in `domains`) with the solution
     */
    cookieRequired?: boolean
}

interface IAlibabaTaskRequest extends ITask {
    type: "CustomTask"
    class: "alibaba"
    /**
     * Full URL of the page with the captcha
     */
    websiteURL: string
    /**
     * @see {@link IAlibabaTaskRequestMetadata}
     */
    metadata: IAlibabaTaskRequestMetadata
}

interface IAlibabaTaskResponse extends ITaskSolution {
    /**
     * Not returned for tasks with `punishUrl`, which return only `domains`
     */
    data?: {
        /**
         * JSON string with sceneId, certifyId, deviceToken and data
         */
        tokens: string
    }
    /**
     * Cookies by domain, if `cookieRequired` or `punishUrl` was set
     */
    domains?: Record<string, object>
}
