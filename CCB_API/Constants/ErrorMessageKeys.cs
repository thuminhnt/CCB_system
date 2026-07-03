namespace CCB_API.Constants;

public static class ErrorMessageKeys
{
    public const string ErrorsUnknown = "errors.unknown";
    public const string ErrorsInternalServer = "errors.internal_server";
    public const string ErrorsNotFound = "errors.not_found";
    public const string ErrorsForeignKeyConflict = "errors.foreign_key_conflict";
    public const string ErrorsUniqueConflict = "errors.unique_conflict";
    public const string ErrorsBadRequest = "errors.bad_request";
    public const string ErrorsForbidden = "errors.forbidden";

    public const string AuthEmailAlreadyUsed = "auth.email_already_used";
    public const string AuthNationalIdAlreadyUsed = "auth.national_id_already_used";
    public const string AuthPasswordChanged = "auth.password_changed";
    public const string AuthInvalidCredentials = "auth.invalid_credentials";
    public const string AuthAccountLocked = "auth.account_locked";
    public const string AuthInvalidResetToken = "auth.invalid_reset_token";
    public const string AuthInvalidRefreshToken = "auth.invalid_refresh_token";

    public const string ValidationRequired = "validation.required";
    public const string ValidationPasswordConfirmMismatch = "validation.password_confirm_mismatch";

    public const string VeteranConnectionAlreadyExists = "veteran_connections.already_exists";
    public const string VeteranConnectionSelfNotAllowed = "veteran_connections.self_not_allowed";

    public const string CommunityEventAlreadyRegistered = "community_events.already_registered";
    public const string CommunityEventFull = "community_events.event_full";
    public const string CommunityEventNotRegistered = "community_events.not_registered";

    public const string MediaUploadFailed = "media.upload_failed";
    public const string MediaFileTooLarge = "media.file_too_large";
    public const string MediaInvalidType = "media.invalid_type";

    public const string VeteranProfileRequired = "veterans.profile_required";

    public const string UsersImportDuplicateNationalId = "users.import.duplicate_national_id";
    public const string UsersImportEmptyFile = "users.import.empty_file";
    public const string UsersImportInvalidHeader = "users.import.invalid_header";
    public const string UsersImportInvalidFile = "users.import.invalid_file";
    public const string UsersImportSuccess = "users.import.success";

    public const string VeteranVerificationAlreadyVerified = "veteran_verification.already_verified";
    public const string VeteranVerificationPendingExists = "veteran_verification.pending_exists";
    public const string VeteranVerificationExtractionFailed = "veteran_verification.extraction_failed";
    public const string VeteranVerificationNotConfigured = "veteran_verification.not_configured";
}
