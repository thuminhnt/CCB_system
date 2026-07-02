namespace CCB_API.Constants;

public static class ErrorCodes
{
    public const string Unknown = "UNKNOWN";
    public const string InternalServerError = "INTERNAL_SERVER_ERROR";
    public const string ValidationFailed = "VALIDATION_FAILED";
    public const string NotFound = "NOT_FOUND";
    public const string ForeignKeyConflict = "FOREIGN_KEY_CONFLICT";
    public const string UniqueConflict = "UNIQUE_CONFLICT";
    public const string Unauthorized = "UNAUTHORIZED";
    public const string Forbidden = "FORBIDDEN";
    public const string BadRequest = "BAD_REQUEST";

    public const string EmailAlreadyUsed = "EMAIL_ALREADY_USED";
    public const string InvalidCredentials = "INVALID_CREDENTIALS";
    public const string AccountLocked = "ACCOUNT_LOCKED";
    public const string InvalidResetToken = "INVALID_RESET_TOKEN";
    public const string InvalidRefreshToken = "INVALID_REFRESH_TOKEN";
    public const string PasswordConfirmMismatch = "PASSWORD_CONFIRM_MISMATCH";
    public const string ConnectionAlreadyExists = "CONNECTION_ALREADY_EXISTS";
    public const string SelfConnectionNotAllowed = "SELF_CONNECTION_NOT_ALLOWED";
    public const string EventAlreadyRegistered = "EVENT_ALREADY_REGISTERED";
    public const string EventFull = "EVENT_FULL";
    public const string EventNotRegistered = "EVENT_NOT_REGISTERED";
    public const string MediaUploadFailed = "MEDIA_UPLOAD_FAILED";
    public const string MediaFileTooLarge = "MEDIA_FILE_TOO_LARGE";
    public const string MediaInvalidType = "MEDIA_INVALID_TYPE";
    public const string VeteranProfileRequired = "VETERAN_PROFILE_REQUIRED";
    public const string NationalIdAlreadyUsed = "NATIONAL_ID_ALREADY_USED";
    public const string ImportEmptyFile = "IMPORT_EMPTY_FILE";
    public const string ImportInvalidHeader = "IMPORT_INVALID_HEADER";
    public const string ImportInvalidFile = "IMPORT_INVALID_FILE";

    public const string AlreadyVerified = "ALREADY_VERIFIED";
    public const string PendingVerificationExists = "PENDING_VERIFICATION_EXISTS";
    public const string IdCardExtractionFailed = "ID_CARD_EXTRACTION_FAILED";
}
