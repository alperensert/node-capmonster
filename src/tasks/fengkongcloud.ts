import { ITask, ITaskSolution, UAProxy } from "../capmonster"

/**
 * FengkongCloudTask class for handling FengkongCloud captchas
 * @since v1.1.0
 */
export class FengkongCloudTask extends UAProxy {
    /**
     * Initialize a new FengkongCloudTask for handling FengkongCloud captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IFengkongCloudTaskRequest}
     * @returns Only the task you created {@link IFengkongCloudTaskRequest}
     */
    public task = (task: Omit<IFengkongCloudTaskRequest, "type" | "class">) =>
        task

    /**
     * Creates a FengkongCloud captcha task for solving.
     * This task type doesn't use a proxy.
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<IFengkongCloudTaskRequest, "type" | "class">
    ): Promise<number> => {
        const data: IFengkongCloudTaskRequest = {
            type: "CustomTask",
            class: "fengkongcloud",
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
        this._getTaskResult<IFengkongCloudTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IFengkongCloudTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IFengkongCloudTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IFengkongCloudTaskResponse>(
            taskId,
            timeout
        )
}

interface IFengkongCloudTaskRequest extends ITask {
    type: "CustomTask"
    class: "fengkongcloud"
    /**
     * Address of the main page where the captcha is located
     */
    websiteURL: string
    /**
     * The `appid` value from the captcha's /conf request
     */
    websiteKey: string
    metadata?: {
        /**
         * Full URL of smcp.min.js, loaded from castatic.fengkongcloud.com
         */
        apiJsUrl?: string
    }
}

interface IFengkongCloudTaskResponse extends ITaskSolution {
    data: {
        token: string
    }
}
