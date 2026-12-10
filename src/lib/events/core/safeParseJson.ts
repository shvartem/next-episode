type SafeParseJsonResult =
    | {
          success: true;
          data: unknown;
      }
    | {
          success: false;
          error: unknown;
      };

export const safeParseJson = (rawData: string): SafeParseJsonResult => {
    try {
        const data = JSON.parse(rawData);

        return {
            success: true,
            data,
        };
    } catch (error) {
        return {
            success: false,
            error,
        };
    }
};
