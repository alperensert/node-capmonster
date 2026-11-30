import {
    invalidTaskData,
    ITask,
    ITaskSolution,
    RequireAtLeastOne,
    UAProxy,
    warnOnce,
} from "../capmonster"

export class ComplexImageTask extends UAProxy {
    /**
     * Initialize a new ComplexImageTask task for handling the captchas
     * @param clientKey Unique key of your account
     * @since v0.4.2
     */
    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Creates only the task configuration for reuseable tasks.
     * @param task {@link IComplexImageTaskRequest}
     * @returns Only the task you created {@link IComplexImageTaskRequest}
     * @since v0.4.2
     */
    public task = ((task: ComplexImageTaskInput) =>
        task) as ComplexImageTaskBuilder

    /**
     * Creates a complex image task for solving
     * @param task {@link task}
     * @returns ID of the created task
     * @throws CapmonsterError, if a recognition task that needs
     * `metadata.TaskArgument` is given without it
     * @since v0.4.2
     */
    public createWithTask = async (
        task: ComplexImageTaskInput
    ): Promise<number> => {
        if (task.class === "funcaptcha")
            warnOnce(
                'ComplexImageTask: class "funcaptcha" is no longer documented by CapMonster Cloud and may fail; it will be removed from the types in 2.0.'
            )
        const data =
            task.class === "recognition"
                ? { type: "ComplexImageTask", ...this.recognitionTask(task) }
                : { type: "ComplexImageTask", ...task }
        const [userAgentData] = this.isUserAgentTask(data)
        return await this._createTask(userAgentData)
    }

    /**
     * Get task result
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns Returns the solution if captcha is solved, otherwise null
     * @also see {@link joinTaskResult}
     */
    public getTaskResult = async <A = boolean[]>(taskId: number) =>
        this._getTaskResult<IComplexImageTaskResponse<A>>(taskId)

    /**
     * Get task result. This function is waits until task to be solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns Solution of the task
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @also see {@link getTaskResult}
     */
    public joinTaskResult = async <A = boolean[]>(
        taskId: number,
        timeout?: number
    ) => this._joinTaskResult<IComplexImageTaskResponse<A>>(taskId, timeout)

    /**
     * Get task result with its status and cost.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @returns {@link TaskResult}; its solution is null while the task is processing
     * @since v1.1.0
     */
    public getTaskResultDetailed = async <A = boolean[]>(taskId: number) =>
        this._getTaskResultDetailed<IComplexImageTaskResponse<A>>(taskId)

    /**
     * Get task result with its cost. This function waits until the task is solved.
     * @param taskId Task id which returns from {@link createWithTask} function.
     * @param timeout (as seconds) Sets the timeout for the current execution of this function.
     * @returns {@link TaskResult} with the solution
     * @throws CapmonsterError, if task can't be solved in maximum time
     * @since v1.1.0
     */
    public joinTaskResultDetailed = async <A = boolean[]>(
        taskId: number,
        timeout?: number
    ) =>
        this._joinTaskResultDetailed<IComplexImageTaskResponse<A>>(
            taskId,
            timeout
        )

    private recognitionTask = (task: ComplexImageRecognitionInput) => {
        if (!task.metadata?.Task)
            throw invalidTaskData(
                "ComplexImageTask: recognition tasks require metadata.Task"
            )
        const name = task.metadata.Task
        if (name === "bls")
            warnOnce(
                'ComplexImageTask: recognition task "bls" is deprecated; CapMonster Cloud documents it as "bls_3x3" with metadata.TaskArgument. "bls" is still sent as it is and will be removed in 2.0.'
            )
        if (
            TASKS_WITH_ARGUMENT.includes(name) &&
            task.metadata.TaskArgument === undefined
        )
            throw invalidTaskData(
                `ComplexImageTask: recognition task "${name}" requires metadata.TaskArgument`
            )
        if (name === "bills_audio" && task.metadata.PayloadType === undefined)
            return {
                ...task,
                metadata: { ...task.metadata, PayloadType: "Audio" },
            }
        return task
    }

    /**
     * Prepare image from local drive for {@link task} or {@link createWithTask}
     * @param path Local image path. You should resolve
     * the path with `path.resolve` before passing the parameter..
     * @returns The image as converted to base64 string
     * @since v0.4
     */
    public prepareImageFromLocal = async (path: string) =>
        import("fs").then((fs) => fs.readFileSync(path, "base64"))
}

type ComplexImageRecaptchaInput = RequireAtLeastOne<
    Omit<IComplexImageTaskRequest, "type">,
    "imageUrls" | "imagesBase64"
>

type ComplexImageRecognitionInput = Omit<
    IComplexImageRecognitionTaskRequest,
    "type"
>

type ComplexImageTaskInput =
    | ComplexImageRecaptchaInput
    | ComplexImageRecognitionInput

/**
 * Returns the task with the type of its class, so 1.0 code that reads
 * `task.metadata.Grid` still compiles.
 */
type ComplexImageTaskBuilder = {
    (task: ComplexImageRecaptchaInput): ComplexImageRecaptchaInput
    (task: ComplexImageRecognitionInput): ComplexImageRecognitionInput
}

/**
 * Recognition tasks, see the "ComplexImageTask Recognition" pages of the
 * CapMonster Cloud docs. "bls" is deprecated, use "bls_3x3".
 * @since v1.1.0
 */
type RecognitionTaskName =
    | "oocl_rotate_new"
    | "oocl_rotate_double_new"
    | "betpunch_3x3_rotate"
    | "baidu"
    | "bls_3x3"
    | "bls"
    | "shein"
    | "bills_audio"
    | "dli"
    | "MathSum"
    | "portugal_text_find_icon"

const TASKS_WITH_ARGUMENT: RecognitionTaskName[] = [
    "bls_3x3",
    "portugal_text_find_icon",
]

interface IComplexImageTaskRequest extends ITask {
    type: "ComplexImageTask"
    /**
     * Specifies the task object class: "recaptcha" here,
     * "recognition" for {@link IComplexImageRecognitionTaskRequest}.
     * "funcaptcha" is no longer documented (deprecated since v1.1.0).
     */
    class: "recaptcha" | "funcaptcha"
    /**
     * Address of the page with the captcha
     * @since v1.1.0
     */
    websiteURL?: string
    /**
     * List with image URLs.
     */
    imageUrls?: string[]
    /**
     * List with images in base64 format
     */
    imagesBase64?: string[]
    /**
     * @also see {@link MetaData}
     */
    metadata: RequireAtLeastOne<MetaData, "Task" | "TaskDefinition">
}

/**
 * @since v1.1.0
 */
interface IComplexImageRecognitionTaskRequest extends ITask {
    type: "ComplexImageTask"
    class: "recognition"
    /**
     * List with images (or audio for "bills_audio") in base64 format
     */
    imagesBase64: string[]
    metadata: {
        /**
         * The recognition task
         */
        Task: RecognitionTaskName
        /**
         * The task's instruction or argument, e.g. the number for "bls_3x3".
         * Required for "bls_3x3" and "portugal_text_find_icon".
         */
        TaskArgument?: string
        /**
         * Payload type; set to "Audio" automatically for "bills_audio"
         */
        PayloadType?: "Audio"
    }
}

/**
 * @typeParam A Type of the answer. For "recaptcha" it's a list of booleans,
 * "true" means that you need to click on the image at that position.
 * For "recognition" tasks it depends on the task (numbers, coordinates or
 * text), e.g. `getTaskResult<number[]>(taskId)`.
 */
interface IComplexImageTaskResponse<A = boolean[]> extends ITaskSolution {
    answer: A
    /**
     * Returned by recognition tasks, e.g. {"AnswerType": "Text"}
     * @since v1.1.0
     */
    metadata?: Record<string, string>
}

interface MetaData {
    /**
     * Image grid size
     */
    Grid?: string | "4x4" | "3x3" | "1x1"
    /**
     * ## Only for ReCaptcha images!
     * Technical value that defines the task type.
     * ### How to get TaskDefinition?
     * The data can be found in responses to "/recaptcha/{recaptchaApi}/reload"
     * or "/recaptcha/{recaptchaApi}/userverify" requests, where recaptchaApi
     * is "enterprise" or "api2" depending on the Recaptcha type. The response
     * contains json, in which one can take a list of TaskDefinitions for loaded captchas.
     */
    TaskDefinition?: string
    /**
     * Task text (in English).
     * @see TaskDefinition
     */
    Task?: string
}
