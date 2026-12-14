import type {RequestHandler} from 'express';

interface CorsOptions {
    methods: string[];
    headers: string[];
    handlePlainOptions?: boolean;
}

export function createCorsPreflight(options: CorsOptions): RequestHandler {
    const methods = options.methods.join(', ');
    const headers = options.headers.join(', ');

    return (req, res, next) => {
        if (req.method !== 'OPTIONS' || (!options.handlePlainOptions && !req.get('Access-Control-Request-Method'))) {
            next();

            return;
        }

        res.set('Access-Control-Allow-Methods', methods);
        res.set('Access-Control-Allow-Headers', headers);
        res.status(204).end();
    };
}
