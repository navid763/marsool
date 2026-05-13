import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiResponse } from "@/src/types/api";


export interface ZodFlattenedError {
    formErrors: string[];
    fieldErrors: Record<string, string[] | undefined>;
}

export function validateInput<T>(
    schema: z.ZodType<T>,
    data: unknown
):
    | { success: true; data: T }
    | { success: false; response: NextResponse } {

    const result = schema.safeParse(data);

    if (!result.success) {

        const flattenedError = result.error.flatten();

        return {
            success: false,
            response: NextResponse.json<ApiResponse<null, ZodFlattenedError>>(
                {
                    error: true,
                    message: "اطلاعات ورودی نامعتبر است",
                    code: "INPUT_VALIDATION_ERROR",
                    details: flattenedError,
                },
                { status: 400 }
            ),
        };
    }

    return { success: true, data: result.data };
}
