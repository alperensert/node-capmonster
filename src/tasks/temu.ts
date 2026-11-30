import { ITask, ITaskSolution, UAProxy, warnOnce } from "../capmonster"

/**
 * @deprecated since v1.1.0, TemuTask is no longer in the CapMonster Cloud
 * docs. Will be removed in 2.0.
 */
export class TemuTask extends UAProxy {
    /**
     * Initialize a new TemuTask for handling Temu captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link ITemuTaskRequest}
     * @returns Only the task you created {@link ITemuTaskRequest}
     */
    public task = (task: Omit<ITemuTaskRequest, "type" | "class">) => task

    /**
     * Creates a Temu captcha task for solving
     * @param task {@link task}
     * @returns ID of the created task
     */
    public createWithTask = async (
        task: Omit<ITemuTaskRequest, "type" | "class">
    ): Promise<number> => {
        warnOnce(
            "TemuTask is deprecated: it is no longer in the CapMonster Cloud docs and may stop working. It will be removed in 2.0."
        )
        const data: ITemuTaskRequest = {
            type: "CustomTask",
            class: "Temu",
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
        this._getTaskResult<ITemuTaskResponse>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async (taskId: number, timeout?: number) =>
        this._joinTaskResult<ITemuTaskResponse>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async (taskId: number) =>
        this._getTaskResultDetailed<ITemuTaskResponse>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async (taskId: number, timeout?: number) =>
        this._joinTaskResultDetailed<ITemuTaskResponse>(taskId, timeout)
}

interface ITemuTaskRequest extends ITask {
    type: "CustomTask"
    class: "Temu"
    /**
     * Address of the main page where the captcha is solved
     */
    websiteURL: string
    /**
     * Temu website key
     */
    websiteKey: string
    metadata?: {
        /**
         * Cookies from `document.cookie` on the page with the captcha
         * @since v1.1.0
         */
        cookie: string
    }
}

// eslint-disable-next-line @typescript-eslint/no-empty-interface
interface ITemuTaskResponse extends ITaskSolution {}
