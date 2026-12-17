import {TvMazeError} from '../TvMazeError.ts';

const timeoutMs = 15_000;

export async function fetchTvMaze(url: string | URL, options?: {allowNotFound: boolean}): Promise<unknown> {
    const signal = AbortSignal.timeout(timeoutMs);
    let response: Response;

    try {
        response = await fetch(url, {signal});
    } catch (cause) {
        throw new TvMazeError('TVmaze request failed', {cause});
    }

    if (!response.ok) {
        await response.body?.cancel().catch(() => {
            // Сбой при отмене чтения не меняет обработку HTTP-статуса.
        });

        if (options?.allowNotFound && response.status === 404) {
            return undefined;
        }

        throw new TvMazeError(`TVmaze returned ${response.status}`);
    }

    try {
        return await response.json();
    } catch (cause) {
        throw new TvMazeError('Invalid TVmaze response', {cause});
    }
}
