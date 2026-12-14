import type {SSEMessage} from '../../../../shared/sseMessages.ts';

export function formatSSEMessage(message: SSEMessage): string {
    return `data: ${JSON.stringify(message)}\n\n`;
}
