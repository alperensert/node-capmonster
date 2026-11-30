import {
    invalidTaskData,
    ITask,
    ITaskSolution,
    ProxyConfig,
    UAProxy,
} from "../capmonster"

/**
 * ProtonTask class for handling Proton captchas
 * @since v1.1.0
 */
export class ProtonTask extends UAProxy {
    /**
     * Initialize a new ProtonTask for handling Proton captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IProtonTaskRequest}
     * @returns Only the task you created {@link IProtonTaskRequest}
     */
    public task = (
        task: Omit<IProtonTaskRequest, "type" | "class"> & {
            proxy?: ProxyConfig
        }
    ) => task

    /**
     * Creates a Proton captcha task for solving.
     * A proxy is required for this task type.
     * @param task {@link task}
     * @returns ID of the created task
     * @throws CapmonsterError, if the task is given without a proxy
     */
    public createWithTask = async (
        task: Omit<IProtonTaskRequest, "type" | "class"> & {
            proxy?: ProxyConfig
        }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        const data: IProtonTaskRequest = {
            type: "CustomTask",
            class: "proton",
            ...rest,
        }
        const [proxyData, hasProxy] = this.isProxyTask(data, proxy)
        if (!hasProxy) throw invalidTaskData("ProtonTask: a proxy is required")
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
        this._getTaskResult<IProtonTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IProtonTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IProtonTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IProtonTaskResponse>(taskId, timeout)
}

interface IProtonTaskRequest extends ITask {
    type: "CustomTask"
    class: "proton"
    /**
     * Address of the main page where the captcha is located
     */
    websiteURL: string
    metadata: {
        /**
         * The HumanVerificationToken from the site's response
         */
        HumanVerificationToken: string
        /**
         * The action on the site: "login" or "signup"
         */
        pageAction: "login" | "signup"
    }
}

interface IProtonTaskResponse extends ITaskSolution {
    data: {
        tokens: string
    }
}
