import { ITask, ITaskSolution, UAProxy } from "../capmonster"

/**
 * ARCaptchaTask class for handling ARCaptcha captchas
 * @since v1.1.0
 */
export class ARCaptchaTask extends UAProxy {
    /**
     * Initialize a new ARCaptchaTask for handling ARCaptcha captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IARCaptchaTaskRequest}
     * @returns Only the task you created {@link IARCaptchaTaskRequest}
     */
    public task = (task: Omit<IARCaptchaTaskRequest, "type">) => task

    /**
     * Creates an ARCaptcha captcha task for solving.
     * This task type doesn't use a proxy.
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<IARCaptchaTaskRequest, "type">
    ): Promise<number> => {
        const data: IARCaptchaTaskRequest = {
            type: "ArCaptchaTask",
            ...task,
        }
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
        this._getTaskResult<IARCaptchaTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IARCaptchaTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IARCaptchaTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IARCaptchaTaskResponse>(taskId, timeout)
}

interface IARCaptchaTaskRequest extends ITask {
    type: "ArCaptchaTask"
    /**
     * Address of the main page where the captcha is located
     */
    websiteURL: string
    /**
     * The `site_key` value of the ARCaptcha widget
     */
    websiteKey: string
    /**
     * true if the captcha is invisible
     */
    isInvisible?: boolean
}

interface IARCaptchaTaskResponse extends ITaskSolution {
    token: string
}
