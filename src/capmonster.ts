/* eslint-disable @typescript-eslint/no-non-null-assertion */
import axios, { AxiosInstance } from "axios"
import { CapmonsterError } from "./capmonster_error"

export class CapmonsterClient {
    clientKey: string
    private static hostUrl = "https://api.capmonster.cloud"
    private static balanceUrl = "/getBalance"
    private static createTaskUrl = "/createTask"
    private static taskResultUrl = "/getTaskResult"
    private static reportIncorrectImageUrl = "/reportIncorrectImageCaptcha"
    private static reportIncorrectTokenUrl = "/reportIncorrectTokenCaptcha"
    private static userAgentUrl =
        "https://capmonster.cloud/api/useragent/actual"
    private callbackUrl?: string
    private request: AxiosInstance
    private timeout = 120

    /**
     * Initialize a new capmonster client for handling the captchas
     * @param clientKey Unique key of your account
     */
    constructor(clientKey: string) {
        this.clientKey = clientKey
        this.request = axios.create({
            baseURL: CapmonsterClient.hostUrl,
            validateStatus: (status) => {
                return (
                    (status >= 200 && status < 300) ||
                    (status >= 400 && status < 500)
                )
            },
        })
    }

    /**
     * @returns Balance of your account
     */
    public getBalance = async (): Promise<number> => {
        const requestData: Pick<IRequest, "clientKey"> = {
            clientKey: this.clientKey,
        }
        const response = await this.request.post<Omit<IResponse, "taskId">>(
            CapmonsterClient.balanceUrl,
            requestData
        )
        this.checkResponse(response.data)
        return (response.data as WithRequired<typeof response.data, "balance">)
            .balance
    }

    /**
     * Convert cookies to string
     * @param cookies Your cookies as a object
     * @since v0.4
     */
    public convertCookies = (cookies: {
        [key: string]: string | number | boolean
    }): string => {
        let _cookies = ""
        for (const [key, value] of Object.entries(cookies)) {
            _cookies += `${key}=${value};`
        }
        return _cookies.slice(0, -1)
    }

    /**
     * Sets the callback url for all tasks, globally.
     *
     *
     * Contents are sent by POST
     * request and are same to the contents. of getTaskResult method. The content of the response
     * is not checked and you must  accept the request in
     * 2 seconds then the connection will be closed.
     * @param url Web address where we will send result of captcha task processing.
     */
    public setCallbackUrl = (url: string): void => {
        this.callbackUrl = url
    }

    /**
     * Unset the callback url for all tasks, globally.
     */
    public unsetCallbackUrl = (): void => (this.callbackUrl = undefined)

    /**
     * Sets the timeout for the entire client.
     * @param timeout As seconds, must between 1 and 300.
     */
    public setTimeout = (timeout: number) => {
        if (timeout > 0 && timeout <= 300) this.timeout = timeout
    }

    /**
     * Report an incorrect image captcha solution.
     * @param taskId Task ID to report
     */
    public reportIncorrectImageCaptcha = async (
        taskId: number
    ): Promise<void> => {
        const requestData: Omit<IRequest, "callbackUrl"> = {
            clientKey: this.clientKey,
            taskId,
        }
        const { data } = await this.request.post<IErrorResponse>(
            CapmonsterClient.reportIncorrectImageUrl,
            requestData
        )
        this.checkResponse(data)
    }

    /**
     * Report an incorrect token captcha solution
     * (reCAPTCHA v2/v3/Enterprise, GeeTest, Turnstile).
     * @param taskId Task ID to report
     */
    public reportIncorrectTokenCaptcha = async (
        taskId: number
    ): Promise<void> => {
        const requestData: Omit<IRequest, "callbackUrl"> = {
            clientKey: this.clientKey,
            taskId,
        }
        const { data } = await this.request.post<IErrorResponse>(
            CapmonsterClient.reportIncorrectTokenUrl,
            requestData
        )
        this.checkResponse(data)
    }

    /**
     * Returns the current valid Windows User-Agent string
     * from CapMonster Cloud. Use this UA when captcha tasks
     * require a userAgent parameter.
     */
    public getUserAgent = async (): Promise<string> => {
        const { data } = await axios.get<string>(CapmonsterClient.userAgentUrl)
        return data
    }

    protected _createTask = async <T extends ITask>(task: T) => {
        const realData: ITaskRequest<T> & { softId: number } = {
            softId: 32,
            task,
            callbackUrl: this.callbackUrl,
            clientKey: this.clientKey,
        }
        const { data: d } = await this.request.post<
            Omit<IResponse, "balance" | "status">
        >(CapmonsterClient.createTaskUrl, realData)
        this.checkResponse(d)
        return d.taskId!
    }

    protected _getTaskResult = async <T extends ITaskSolution>(
        taskId: number
    ): Promise<T | null> =>
        (await this._getTaskResultDetailed<T>(taskId)).solution

    protected _getTaskResultDetailed = async <T extends ITaskSolution>(
        taskId: number
    ): Promise<TaskResult<T>> => {
        const requestData: Omit<IRequest, "callbackUrl"> = {
            clientKey: this.clientKey,
            taskId: taskId,
        }
        const { data } = await this.request.post<
            WithRequired<ITaskResponse<T>, "status">
        >(CapmonsterClient.taskResultUrl, requestData)
        this.checkResponse(data)
        const ready = this.isReady(data)
        return {
            status: data.status,
            solution: ready ? data.solution : null,
            cost: data.cost,
        }
    }

    protected _joinTaskResult = async <T extends ITaskSolution>(
        taskId: number,
        timeout?: number
    ): Promise<T> =>
        (await this._joinTaskResultDetailed<T>(taskId, timeout)).solution

    protected _joinTaskResultDetailed = async <T extends ITaskSolution>(
        taskId: number,
        timeout?: number
    ): Promise<TaskResult<T> & { solution: T }> => {
        const _timeout =
            timeout && timeout <= 300 && timeout > 0 ? timeout : this.timeout
        for (let i = 0; i <= _timeout + 1; i += 2) {
            const result = await this._getTaskResultDetailed<T>(taskId)
            if (result.solution !== null)
                return { ...result, solution: result.solution }
            await this.timer(2000)
        }
        throw new CapmonsterError({
            errorId: -1,
            errorCode: "ERROR_MAXIMUM_TIME_EXCEED",
            errorDescription: "Maximum time is exceed",
        })
    }

    /**
     * @param cookies An array, object or string.
     */
    protected addCookies = (cookies: string | Array<unknown> | object) => {
        let str_cookies = ""
        if (typeof cookies === "string") {
            str_cookies = cookies
        } else if (Array.isArray(cookies)) {
            if (cookies.length % 2 != 0)
                throw Error("Array cookies length must be even numbers")
            cookies.forEach((v, i) => {
                str_cookies += i % 2 == 0 ? `${v}=` : `${v};`
            })
        } else if (typeof cookies === "object") {
            for (const [key, value] of Object.entries(cookies)) {
                str_cookies += `${key}=${value};`
            }
        }
        return str_cookies.slice(-1) == ";"
            ? str_cookies.slice(0, -1)
            : str_cookies
    }

    protected isReady = <
        K extends ITaskSolution,
        T extends WithRequired<ITaskResponse<K>, "status">
    >(
        response: T
    ): response is WithRequired<T, "solution"> => response.status === "ready"

    private timer = (ms: number) =>
        new Promise((resolve) => setTimeout(resolve, ms))

    private checkResponse = <T extends IErrorResponse>(response: T): void => {
        if (response.errorId === 0) return
        throw new CapmonsterError(response)
    }
}

export class UAProxy extends CapmonsterClient {
    protected proxy: IProxyTaskRequest = {}
    protected userAgent: IUserAgentTaskRequest = {}

    constructor(clientKey: string) {
        super(clientKey)
    }

    /**
     * Sets a global user agent for using in tasks which supports user agent
     * @param userAgent Browser's User-Agent which is used in emulation.
     */
    public setUserAgent = (userAgent: string): void => {
        this.userAgent = {
            userAgent,
        }
    }

    /**
     * Resets the global user agent if any.
     * @deprecated since v0.4
     */
    public resetUserAgent = (): void => {
        console.warn(
            "This function is deprecated, use `unsetUserAgent` to avoid errors in future versions"
        )
        this.userAgent = {}
    }

    /**
     * Resets the global user agent if any.
     */
    public unsetUserAgent = (): void => {
        this.userAgent = {}
    }

    /**
     * Sets the proxy for using in tasks which supports.
     * @param proxyType Type of the proxy
     * @param proxyAddress Proxy IP address IPv4/IPv6
     * @param proxyPort Proxy port
     * @param proxyLogin Login for proxy which requires authorizaiton (basic)
     * @param proxyPassword Proxy password
     * @deprecated since v0.4 - use `setGlobalProxy`
     */
    public setProxy = (
        proxyType: ProxyType,
        proxyAddress: string,
        proxyPort: number,
        proxyLogin?: string,
        proxyPassword?: string
    ): void => {
        console.warn(
            "This function is deprecated, use `setGlobalProxy` to avoid errors in future versions"
        )
        this.proxy = {
            proxyType,
            proxyPort,
            proxyAddress,
            proxyLogin,
            proxyPassword,
        }
    }

    /**
     * Sets the proxy for using in tasks which supports.
     * @param proxy Proxy
     * @since v0.4
     * @deprecated since v0.5 - pass proxy directly to `task()` or `createWithTask()`. Will be removed in a future version.
     */
    public setGlobalProxy = (
        proxy: WithRequired<
            IProxyTaskRequest,
            "proxyType" | "proxyAddress" | "proxyPort"
        >
    ) => {
        console.warn(
            "setGlobalProxy is deprecated. Pass proxy config directly to task() or createWithTask(). It will be removed in a future version."
        )
        this.proxy = proxy
    }

    /**
     * Disables (by deleting the proxy instance) proxy.
     * @deprecated since v0.4 - use `resetProxy` instead
     */
    public disableProxy = (): void => {
        console.warn(
            "This function is deprecated, use `resetProxy` to avoid errors in future versions"
        )
        this.proxy = {}
    }

    /**
     * Resets the proxy if any
     * @since v0.4
     * @deprecated since v0.5 - pass proxy directly to `task()` or `createWithTask()`. Will be removed in a future version.
     */
    public unsetProxy = (): void => {
        console.warn(
            "unsetProxy is deprecated. Pass proxy config directly to task() or createWithTask(). It will be removed in a future version."
        )
        this.proxy = {}
    }

    protected isUserAgentTask = <T extends ITask>(
        data: T
    ): [(T & IUserAgentTaskRequest) | T, boolean] => {
        if (this.userAgent.userAgent !== undefined) {
            const dataWithUserAgent: T & IUserAgentTaskRequest = {
                ...data,
                ...this.userAgent,
            }
            return [dataWithUserAgent, true]
        }
        return [data, false]
    }

    /**
     * Adds the task's proxy, or the global one, to the task data.
     * The task type is left as it is: the API takes the proxy as optional
     * fields of the same type, so no "Proxyless" suffix is added (since v1.1.0).
     */
    protected isProxyTask = <T extends ITask>(
        data: T,
        taskProxy?: ProxyConfig
    ): [(T & IProxyTaskRequest) | T, boolean] => {
        const proxy =
            taskProxy ??
            (this.proxy.proxyType !== undefined &&
            this.proxy.proxyAddress !== undefined &&
            this.proxy.proxyPort !== undefined
                ? this.proxy
                : undefined)
        if (proxy) {
            const dataWithProxy: T & IProxyTaskRequest = {
                ...data,
                ...proxy,
            }
            return [dataWithProxy, true]
        }
        return [data, false]
    }

    /**
     * The 1.0 behaviour of {@link isProxyTask}, kept for deprecated request
     * forms so they are sent exactly as before: without a proxy, "Proxyless"
     * is appended to the type. Will be removed in 2.0.
     */
    protected isLegacyProxyTask = <T extends ITask>(
        data: T,
        taskProxy?: ProxyConfig
    ): [(T & IProxyTaskRequest) | T, boolean] => {
        const [proxyData, hasProxy] = this.isProxyTask(data, taskProxy)
        if (hasProxy) return [proxyData, true]
        return [{ ...data, type: `${data.type}Proxyless` }, false]
    }

    protected resolveProxy = (taskProxy?: ProxyConfig): IProxyTaskRequest => {
        return taskProxy ?? this.proxy
    }
}

const shownWarnings = new Set<string>()

/**
 * Writes a warning once per process, so repeated task creation
 * doesn't flood the logs.
 * @internal
 */
export const warnOnce = (message: string): void => {
    if (shownWarnings.has(message)) return
    shownWarnings.add(message)
    console.warn(message)
}

/**
 * Resets the warnings shown by {@link warnOnce}. Used by tests.
 * @internal
 */
export const resetWarnings = (): void => shownWarnings.clear()

/**
 * Warns that a task is sent without the proxy the API documents as required.
 * @internal
 */
export const warnProxyRequired = (taskName: string): void =>
    warnOnce(
        `${taskName}: CapMonster Cloud requires a proxy for this task, but none was given. The task may fail; pass "proxy" to task() or createWithTask().`
    )

/**
 * Builds the error thrown when task data is rejected before it is sent.
 * @internal
 */
export const invalidTaskData = (description: string): CapmonsterError =>
    new CapmonsterError({
        errorId: -1,
        errorCode: "ERROR_INVALID_TASK_DATA",
        errorDescription: description,
    })

type WithRequired<T, K extends keyof T> = T & { [P in K]-?: T[P] }
type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>

export interface IErrorResponse {
    errorId: number
    errorCode?: string
    errorDescription?: string
}

export interface IRequest {
    clientKey: string
    callbackUrl: string
    taskId: number
}

export interface ITaskRequest<T extends ITask>
    extends PartialBy<
        Pick<IRequest, "clientKey" | "callbackUrl">,
        "callbackUrl"
    > {
    task: T
}

export interface ITask {
    type: string
}

export interface IUserAgentTaskRequest {
    userAgent?: string
}

export type ProxyType = "http" | "https" | "socks4" | "socks5"

export interface IProxyTaskRequest {
    proxyType?: ProxyType
    proxyAddress?: string
    proxyPort?: number
    proxyLogin?: string
    proxyPassword?: string
}

// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface ITaskSolution {}

export interface ITaskResponse<T extends ITaskSolution>
    extends IErrorResponse,
        Pick<IResponse, "status"> {
    solution?: T
    cost?: number
}

/**
 * Task result with its status and cost, as returned by the
 * `getTaskResultDetailed` and `joinTaskResultDetailed` methods.
 * @since v1.1.0
 */
export interface TaskResult<T extends ITaskSolution = ITaskSolution> {
    status: "processing" | "ready"
    /**
     * Solution of the task, null while the task is processing
     */
    solution: T | null
    /**
     * Cost of the task in USD, if the API reported it
     */
    cost?: number
}

export interface IResponse extends IErrorResponse {
    balance?: number
    taskId?: number
    status?: "processing" | "ready"
}

export type ProxyConfig = Required<
    Pick<IProxyTaskRequest, "proxyType" | "proxyAddress" | "proxyPort">
> &
    Pick<IProxyTaskRequest, "proxyLogin" | "proxyPassword">

export type RequireAtLeastOne<T, Keys extends keyof T = keyof T> = Pick<
    T,
    Exclude<keyof T, Keys>
> &
    {
        [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>>
    }[Keys]
