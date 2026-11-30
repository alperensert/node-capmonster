import {
    IProxyTaskRequest,
    ITask,
    ITaskSolution,
    ProxyConfig,
    UAProxy,
} from "../capmonster"

export class TenDITask extends UAProxy {
    /**
     * Initialize a new TenDITask for handling the captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link ITenDITaskRequest}
     * @returns Only the task you created {@link ITenDITaskRequest}
     */
    public task = (
        task: Omit<ITenDITaskRequest, "type" | "class"> & {
            proxy?: ProxyConfig
        }
    ) => task

    /**
     * Creates a TenDITask for solving
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<ITenDITaskRequest, "type" | "class"> & {
            proxy?: ProxyConfig
        }
    ): Promise<number> => {
        const { proxy, ...rest } = task
        const data: ITenDITaskRequest = {
            type: "CustomTask",
            class: "TenDI",
            ...rest,
            // Per-task proxy only: 1.0 never sent the global proxy for TenDI
            ...proxy,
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
        this._getTaskResult<ITenDITaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<ITenDITaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<ITenDITaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<ITenDITaskResponse>(taskId, timeout)
}

interface ITenDITaskRequestMetaData {
    /**
     * Link to the captcha script, usually named `TCaptcha.js` or `TCaptcha-global.js`
     * (`TJNCaptcha*.js` or `TJCaptcha*.js` for the second version)
     * @since v1.1.0
     */
    captchaUrl?: string
    /**
     * The Aid value, obtained from the target website before creating the task
     * @since v1.1.0
     */
    aidEncrypted?: string
}

interface ITenDITaskRequest extends ITask, IProxyTaskRequest {
    type: "CustomTask"
    class: "TenDI"
    /**
     * Address of the main page where the captcha is solved.
     */
    websiteURL: string
    /**
     * captchaAppId. For example "websiteKey": "189123456" - is a unique parameter for your site.
     * You can take it from an html page with a captcha or from traffic (see description below).
     */
    websiteKey: string
    /**
     * @see {@link ITenDITaskRequestMetaData}
     * @since v1.1.0
     */
    metadata?: ITenDITaskRequestMetaData
}

interface ITenDITaskResponse extends ITaskSolution {
    data: ITenDITaskResponseData
    headers: Record<string, string>
}

interface ITenDITaskResponseData {
    randstr: string
    ticket: string
}
