import {
    ITask,
    ITaskSolution,
    ProxyConfig,
    UAProxy,
    warnOnce,
} from "../capmonster"

/**
 * @deprecated since v1.1.0, CastleTask is no longer in the CapMonster Cloud
 * docs. Will be removed in 2.0.
 */
export class CastleTask extends UAProxy {
    /**
     * Initialize a new CastleTask for handling Castle captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link ICastleTaskRequest}
     * @returns Only the task you created {@link ICastleTaskRequest}
     */
    public task = (
        task: Omit<ICastleTaskRequest, "type"> & { proxy?: ProxyConfig }
    ) => task

    /**
     * Creates a Castle captcha task for solving
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<ICastleTaskRequest, "type"> & { proxy?: ProxyConfig }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        warnOnce(
            "CastleTask is deprecated: it is no longer in the CapMonster Cloud docs and may stop working. It will be removed in 2.0."
        )
        const data: ICastleTaskRequest = {
            type: "CastleTask",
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
        this._getTaskResult<ICastleTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<ICastleTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<ICastleTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<ICastleTaskResponse>(taskId, timeout)
}

interface ICastleTaskRequest extends ITask {
    type: "CastleTask" | "CastleTaskProxyless"
    /**
     * Address of the page where the captcha is solved
     */
    websiteURL: string
    /**
     * Castle website key
     */
    websiteKey: string
}

// eslint-disable-next-line @typescript-eslint/no-empty-interface
interface ICastleTaskResponse extends ITaskSolution {}
