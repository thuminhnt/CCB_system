using CCB_API.DTOs.Common;
using Npgsql;

namespace CCB_API.Helpers;

public static class DbExceptionHelper
{
    public static bool IsForeignKeyViolation(Exception exception) =>
        TryGetPostgresException(exception, out var pg) &&
        pg.SqlState == PostgresErrorCodes.ForeignKeyViolation;

    public static bool IsUniqueViolation(Exception exception) =>
        TryGetPostgresException(exception, out var pg) &&
        pg.SqlState == PostgresErrorCodes.UniqueViolation;

    public static ApiErrorDetail? MapToApiError(Exception exception)
    {
        if (IsForeignKeyViolation(exception))
            return ApiErrors.ForeignKeyConflict();

        if (IsUniqueViolation(exception))
            return ApiErrors.UniqueConflict();

        return null;
    }

    private static bool TryGetPostgresException(Exception exception, out PostgresException postgresException)
    {
        for (var ex = exception; ex != null; ex = ex.InnerException)
        {
            if (ex is PostgresException pg)
            {
                postgresException = pg;
                return true;
            }
        }

        postgresException = null!;
        return false;
    }
}
