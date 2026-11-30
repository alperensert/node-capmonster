import { CapmonsterClient, ITask, ITaskSolution } from "../capmonster"

/**
 * RecaptchaV3EnterpriseTask class for handling reCAPTCHA v3 Enterprise captchas
 * @since v1.1.0
 */
export class RecaptchaV3EnterpriseTask extends CapmonsterClient {
    /**
     * Initialize a new RecaptchaV3EnterpriseTask for handling reCAPTCHA v3 Enterprise captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IRecaptchaV3EnterpriseTaskRequest}
     * @returns Only the task you created {@link IRecaptchaV3EnterpriseTaskRequest}
     */
    public task = (task: Omit<IRecaptchaV3EnterpriseTaskRequest, "type">) =>
        task

    /**
     * Creates a reCAPTCHA v3 Enterprise captcha task for solving.
     * This task type doesn't use a proxy.
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<IRecaptchaV3EnterpriseTaskRequest, "type">
    ): Promise<number> => {
        const data: IRecaptchaV3EnterpriseTaskRequest = {
            type: "RecaptchaV3EnterpriseTask",
            ...task,
        }
        return await this._createTask(data)
    }

    /**
     * Get task result
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns Returns the solution if captcha is solved, otherwise null
     * @also see {@link joinTaskResult}
     */
    public getTaskResult = async (taskId: number) =>
        this._getTaskResult<IRecaptchaV3EnterpriseTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IRecaptchaV3EnterpriseTaskResponse>(
            taskId,
            timeout
        )

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IRecaptchaV3EnterpriseTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IRecaptchaV3EnterpriseTaskResponse>(
            taskId,
            timeout
        )
}

interface IRecaptchaV3EnterpriseTaskRequest extends ITask {
    type: "RecaptchaV3EnterpriseTask"
    /**
     * Address of a webpage with Google reCAPTCHA Enterprise
     */
    websiteURL: string
    /**
     * Recaptcha website key.
     * @example https://www.google.com/recaptcha/enterprise.js?render=THIS_ONE
     */
    websiteKey: string
    /**
     * Value between 0.1 to 0.9.
     */
    minScore?: number
    /**
     * Widget action value, e.g. grecaptcha.enterprise.execute('site_key', {action:'login'})
     */
    pageAction?: string
}

interface IRecaptchaV3EnterpriseTaskResponse extends ITaskSolution {
    gRecaptchaResponse: string
    /**
     * For some sites the API returns the User-Agent to use with the token
     */
    userAgent?: string
}
