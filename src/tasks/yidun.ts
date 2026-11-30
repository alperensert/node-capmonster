import { ITask, ITaskSolution, ProxyConfig, UAProxy } from "../capmonster"

export class YidunTask extends UAProxy {
    /**
     * Initialize a new YidunTask for handling Yidun captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IYidunTaskRequest}
     * @returns Only the task you created {@link IYidunTaskRequest}
     */
    public task = (
        task: Omit<IYidunTaskRequest, "type"> & { proxy?: ProxyConfig }
    ) => task

    /**
     * Creates a Yidun captcha task for solving
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<IYidunTaskRequest, "type"> & { proxy?: ProxyConfig }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        const data: IYidunTaskRequest = {
            type: "YidunTask",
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
        this._getTaskResult<IYidunTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IYidunTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IYidunTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IYidunTaskResponse>(taskId, timeout)
}

interface IYidunTaskRequest extends ITask {
    type: "YidunTask" | "YidunTaskProxyless"
    /**
     * Address of the page where the captcha is solved
     */
    websiteURL: string
    /**
     * Yidun website key (captchaId)
     */
    websiteKey: string
    /**
     * Full URL of the JavaScript file that loads the captcha.
     * Recommended if the site uses `challenge`, `hcg` or `hct`.
     * @since v1.1.0
     */
    yidunGetLib?: string
    /**
     * Subdomain of a custom Yidun API server (without https://), often used
     * by the Enterprise version. Must differ from c.dun.163.com and c-v6.dun.163.com.
     * @since v1.1.0
     */
    yidunApiServerSubdomain?: string
    /**
     * Identifier of the current captcha (Enterprise version)
     * @since v1.1.0
     */
    challenge?: string
    /**
     * Captcha hash used in the request (Enterprise version)
     * @since v1.1.0
     */
    hcg?: string
    /**
     * Numeric timestamp (Enterprise version)
     * @since v1.1.0
     */
    hct?: number
}

// eslint-disable-next-line @typescript-eslint/no-empty-interface
interface IYidunTaskResponse extends ITaskSolution {}
