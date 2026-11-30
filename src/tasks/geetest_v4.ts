import { ITask, ITaskSolution, ProxyConfig, UAProxy } from "../capmonster"

export class GeeTestV4Task extends UAProxy {
    /**
     * Initialize a new GeeTestV4Task for handling the captchas
     * @param clientKey Unique key of your account
     * @since v0.4.5
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IGeeTestTaskRequest}
     * @returns Only the task you created {@link IGeeTestTaskRequest}
     * @since v0.4.5
     */
    public task = (
        task: Omit<IGeeTestV4TaskRequest, "type" | "version"> & {
            proxy?: ProxyConfig
        }
    ) => task

    /**
     * Creates a gee test task for solving
     * @param task {@link task}
     * @returns ID of the created task
     * @since v0.4.5
     */
    public createWithTask = async (
        task: Omit<IGeeTestV4TaskRequest, "type" | "version"> & {
            proxy?: ProxyConfig
        }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        const data: IGeeTestV4TaskRequest = {
            type: "GeeTestTask",
            version: 4,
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
        this._getTaskResult<IGeeTestV4TaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IGeeTestV4TaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IGeeTestV4TaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IGeeTestV4TaskResponse>(taskId, timeout)
}

interface IGeeTestV4TaskRequest extends ITask {
    type: "GeeTestTask" | "GeeTestTaskProxyless"
    version: 4
    /**
     * Address of the page on which the captcha is recognized
     */
    websiteURL: string
    /**
     * The GeeTest identifier key for the domain.
     * Static value, rarely updated.
     * For GeeTestV4, this is the clientId parameter.
     */
    gt: string
    /**
     * Additional parameters for version 4.
     */
    initParameters: Record<string, string>
}

/**
 * All five parameters are required when submitting the form on the target site.
 */
interface IGeeTestV4TaskResponse extends ITaskSolution {
    captcha_id: string
    lot_number: string
    pass_token: string
    gen_time: string
    captcha_output: string
}
