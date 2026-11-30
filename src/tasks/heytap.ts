import { ITask, ITaskSolution, UAProxy } from "../capmonster"

/**
 * HeyTapTask class for handling HeyTap captchas
 * @since v1.1.0
 */
export class HeyTapTask extends UAProxy {
    /**
     * Initialize a new HeyTapTask for handling HeyTap captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IHeyTapTaskRequest}
     * @returns Only the task you created {@link IHeyTapTaskRequest}
     */
    public task = (task: Omit<IHeyTapTaskRequest, "type" | "class">) => task

    /**
     * Creates a HeyTap captcha task for solving.
     * This task type doesn't use a proxy.
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<IHeyTapTaskRequest, "type" | "class">
    ): Promise<number> => {
        const data: IHeyTapTaskRequest = {
            type: "CustomTask",
            class: "heytap",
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
        this._getTaskResult<IHeyTapTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<IHeyTapTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<IHeyTapTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<IHeyTapTaskResponse>(taskId, timeout)
}

interface IHeyTapTaskRequest extends ITask {
    type: "CustomTask"
    class: "heytap"
    /**
     * Address of the main page where the captcha is located
     */
    websiteURL: string
    /**
     * The `ak` parameter of the HeyTap captcha API request
     */
    websiteKey: string
    metadata?: {
        /**
         * HeyTap API server domain without https://, e.g.
         * "captcha-sec.heytapmobi.com". Required if it differs from the default.
         */
        apiServer?: string
    }
}

interface IHeyTapTaskResponse extends ITaskSolution {
    data: {
        token: string
    }
}
