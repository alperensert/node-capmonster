import { ITask, ITaskSolution, ProxyConfig, UAProxy } from "../capmonster"

export class MtCaptchaTask extends UAProxy {
    /**
     * Initialize a new MtCaptchaTask for handling MTCaptcha captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IMtCaptchaTaskRequest}
     * @returns Only the task you created {@link IMtCaptchaTaskRequest}
     */
    public task = (
        task: Omit<IMtCaptchaTaskRequest, "type"> & { proxy?: ProxyConfig }
    ) => task

    /**
     * Creates an MTCaptcha task for solving
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<IMtCaptchaTaskRequest, "type"> & { proxy?: ProxyConfig }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        const data: IMtCaptchaTaskRequest = {
            type: "MTCaptchaTask",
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
        this._getTaskResult<IMtCaptchaTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IMtCaptchaTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IMtCaptchaTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IMtCaptchaTaskResponse>(taskId, timeout)
}

interface IMtCaptchaTaskRequest extends ITask {
    type: "MTCaptchaTask"
    /**
     * Address of the page where the captcha is solved
     */
    websiteURL: string
    /**
     * MTCaptcha website key (sitekey)
     */
    websiteKey: string
    /**
     * The action parameter passed as "act" and shown when validating the token
     * @since v1.1.0
     */
    pageAction?: string
    /**
     * true if the captcha is invisible (has a hidden confirmation field)
     * @since v1.1.0
     */
    isInvisible?: boolean
}

interface IMtCaptchaTaskResponse extends ITaskSolution {
    token: string
}
