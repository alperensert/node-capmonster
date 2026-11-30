import {
    ITask,
    ITaskSolution,
    ProxyConfig,
    UAProxy,
    warnOnce,
} from "../capmonster"

/**
 * @deprecated since v1.1.0, CapMonster Cloud documents reCAPTCHA click as
 * {@link ComplexImageTask} with `class: "recaptcha"`. Will be removed in 2.0.
 */
export class RecaptchaClickTask extends UAProxy {
    /**
     * Initialize a new RecaptchaClickTask for handling reCAPTCHA click-based captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IRecaptchaClickTaskRequest}
     * @returns Only the task you created {@link IRecaptchaClickTaskRequest}
     */
    public task = (
        task: Omit<IRecaptchaClickTaskRequest, "type"> & { proxy?: ProxyConfig }
    ) => task

    /**
     * Creates a reCAPTCHA click task for solving
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<IRecaptchaClickTaskRequest, "type"> & { proxy?: ProxyConfig }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        warnOnce(
            'RecaptchaClickTask is deprecated: CapMonster Cloud documents reCAPTCHA click as ComplexImageTask with class "recaptcha". It will be removed in 2.0.'
        )
        const data: IRecaptchaClickTaskRequest = {
            type: "RecaptchaClickTask",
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
        this._getTaskResult<IRecaptchaClickTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IRecaptchaClickTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IRecaptchaClickTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IRecaptchaClickTaskResponse>(
            taskId,
            timeout
        )
}

interface IRecaptchaClickTaskRequest extends ITask {
    type: "RecaptchaClickTask" | "RecaptchaClickTaskProxyless"
    /**
     * Address of the page where the captcha is solved
     */
    websiteURL: string
    /**
     * reCAPTCHA website key
     */
    websiteKey: string
}

// eslint-disable-next-line @typescript-eslint/no-empty-interface
interface IRecaptchaClickTaskResponse extends ITaskSolution {}
