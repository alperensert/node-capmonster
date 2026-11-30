import { ITask, ITaskSolution, ProxyConfig, UAProxy } from "../capmonster"

/**
 * FriendlyTask class for handling Friendly Captcha captchas
 * @since v1.1.0
 */
export class FriendlyTask extends UAProxy {
    /**
     * Initialize a new FriendlyTask for handling Friendly Captcha captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IFriendlyTaskRequest}
     * @returns Only the task you created {@link IFriendlyTaskRequest}
     */
    public task = (
        task: Omit<IFriendlyTaskRequest, "type" | "class"> & {
            proxy?: ProxyConfig
        }
    ) => task

    /**
     * Creates a Friendly Captcha captcha task for solving.
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<IFriendlyTaskRequest, "type" | "class"> & {
            proxy?: ProxyConfig
        }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        const data: IFriendlyTaskRequest = {
            type: "CustomTask",
            class: "friendly",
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
        this._getTaskResult<IFriendlyTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IFriendlyTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IFriendlyTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IFriendlyTaskResponse>(taskId, timeout)
}

interface IFriendlyTaskRequest extends ITask {
    type: "CustomTask"
    class: "friendly"
    /**
     * Full URL of the page with the captcha
     */
    websiteURL: string
    /**
     * Friendly Captcha site key
     */
    websiteKey: string
    metadata: {
        /**
         * URL of the Friendly Captcha widget JS file
         */
        apiGetLib: string
    }
}

interface IFriendlyTaskResponse extends ITaskSolution {
    data: {
        /**
         * Put it into `input.frc-captcha-solution` (V1) or
         * `input.frc-captcha-response` (V2)
         */
        token: string
    }
}
