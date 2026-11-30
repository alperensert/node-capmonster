import { ITask, ITaskSolution, ProxyConfig, UAProxy } from "../capmonster"

export class AmazonTask extends UAProxy {
    /**
     * Initialize a new AmazonTask for handling the captchas
     * @param clientKey Unique key of your account
     * @since v0.4.4
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates a aws waf captcha task for solving
     * @param task {@link task}
     * @returns ID of the created task
     * @since v0.4.4
     */
    public createWithTask = async (
        task: Omit<IAmazonTaskRequest, "type"> & { proxy?: ProxyConfig }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        const data: IAmazonTaskRequest = {
            type: "AmazonTask",
            ...rest,
        }
        const [proxyData] = this.isProxyTask(data, proxy)
        const [userAgentData] = this.isUserAgentTask(proxyData)
        return await this._createTask(userAgentData)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IAmazonTaskRequest}
     * @returns Only the task you created {@link IAmazonTaskRequest}
     * @since v0.4.4
     */
    public task = (
        task: Omit<IAmazonTaskRequest, "type"> & { proxy?: ProxyConfig }
    ) => task

    /**
     * Get task result
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns Returns the solution if captcha is solved, otherwise null
     * @also see {@link joinTaskResult}
     */
    public getTaskResult = async (taskId: number) =>
        this._getTaskResult<IAmazonTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IAmazonTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IAmazonTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IAmazonTaskResponse>(taskId, timeout)
}

interface IAmazonTaskRequest extends ITask {
    type: "AmazonTaskProxyless" | "AmazonTask"
    /**
     * The address of the main page where captcha is solved
     */
    websiteURL: string
    /**
     * A string that can be retrieved from an html page with a captcha
     * or with javascript by executing the `window.gokuProps.key`
     */
    websiteKey: string
    /**
     * Link to captcha.js
     */
    captchaScript: string
    /**
     * Link to challenge.js (required for challenge mode)
     */
    challengeScript?: string
    /**
     * A string that can be retrieved from an html page with a captcha
     * or with javascript by executing the `window.gokuProps.context`
     * (required for challenge mode)
     */
    context?: string
    /**
     * A string that can be retrieved from an html page with a captcha
     * or with javascript by executing the `window.gokuProps.iv`
     * (required for challenge mode)
     */
    iv?: string
    /**
     * By default false. If you need to use cookies "aws-waf-token", specify the value true.
     * Otherwise, what you will get in return is "captcha_voucher" and "existing_token".
     */
    cookieSolution?: boolean
}

interface IAmazonTaskResponse extends ITaskSolution {
    cookies?: Record<string, string>
    userAgent?: string
    captcha_voucher?: string
    existing_token?: string
}
