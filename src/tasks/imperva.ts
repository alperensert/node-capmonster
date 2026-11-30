import {
    IProxyTaskRequest,
    ITask,
    ITaskSolution,
    ProxyConfig,
    UAProxy,
    warnProxyRequired,
} from "../capmonster"

export class ImpervaTask extends UAProxy {
    /**
     * Initialize a new ImpervaTask for handling Imperva/Incapsula captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IImpervaTaskRequest}
     * @returns Only the task you created {@link IImpervaTaskRequest}
     */
    public task = (
        task: Omit<IImpervaTaskRequest, "type" | "class"> & {
            proxy?: ProxyConfig
        }
    ) => task

    /**
     * Creates an Imperva/Incapsula captcha task for solving.
     * Proxy is required for this task type.
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<IImpervaTaskRequest, "type" | "class"> & {
            proxy?: ProxyConfig
        }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        const data: IImpervaTaskRequest = {
            type: "CustomTask",
            class: "Imperva",
            ...rest,
            ...this.resolveProxy(proxy),
        }
        if (data.proxyType === undefined) warnProxyRequired("ImpervaTask")
        const [userAgentData] = this.isUserAgentTask(data)
        return await this._createTask(userAgentData)
    }

    /**
     * Get task result
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns Returns the solution if captcha is solved, otherwise null
     * @also see {@link joinTaskResult}
     */
    public getTaskResult = async (taskId: number) =>
        this._getTaskResult<IImpervaTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IImpervaTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IImpervaTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IImpervaTaskResponse>(taskId, timeout)
}

interface IImpervaTaskRequestMetaData {
    /**
     * URL of the Incapsula script on the target site
     */
    incapsulaScriptUrl: string
    /**
     * Incapsula cookies from the target site
     */
    incapsulaCookies: string
    /**
     * Reese84 URL endpoint, if the site uses it. Optional since v1.1.0.
     */
    reese84UrlEndpoint?: string
}

interface IImpervaTaskRequest extends ITask, IProxyTaskRequest {
    type: "CustomTask"
    class: "Imperva"
    /**
     * Address of the main page where the captcha is solved.
     */
    websiteURL: string
    /**
     * @see {@link IImpervaTaskRequestMetaData}
     */
    metadata: IImpervaTaskRequestMetaData
}

interface IImpervaTaskResponse extends ITaskSolution {
    domains: Record<string, object>
}
