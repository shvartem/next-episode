const timeoutMs = 15_000;

export async function fetchTvMaze(url: string | URL, options?: {allowNotFound: boolean}): Promise<Response> {
    const response = await fetch(url, {signal: AbortSignal.timeout(timeoutMs)});

    if (!response.ok && !(options?.allowNotFound && response.status === 404)) {
        throw new Error(`TVmaze returned ${response.status}`);
    }

    return response;
}
