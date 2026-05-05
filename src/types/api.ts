export type ApiResponse<T = null> =
    | {
        error: false;
        message: string;
        data?: T;
    }
    | {
        error: true;
        message: string;
        code: string;
        data?: T
    };

