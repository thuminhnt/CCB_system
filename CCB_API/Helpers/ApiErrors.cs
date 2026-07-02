using CCB_API.Constants;
using CCB_API.DTOs.Common;

namespace CCB_API.Helpers;

public static class ApiErrors
{
    public static ApiErrorDetail Unknown(string? fallbackMessage = null) => new()
    {
        Code = ErrorCodes.Unknown,
        MessageKey = ErrorMessageKeys.ErrorsUnknown,
        Message = fallbackMessage ?? "An unexpected error occurred. Please try again later."
    };

    public static ApiErrorDetail InternalServer() => new()
    {
        Code = ErrorCodes.InternalServerError,
        MessageKey = ErrorMessageKeys.ErrorsInternalServer,
        Message = "An internal server error occurred."
    };

    public static ApiErrorDetail NotFound(string? resource = null) => new()
    {
        Code = ErrorCodes.NotFound,
        MessageKey = ErrorMessageKeys.ErrorsNotFound,
        Message = "The requested resource was not found.",
        Params = resource is null ? null : new Dictionary<string, object> { ["resource"] = resource }
    };

    public static ApiErrorDetail ForeignKeyConflict() => new()
    {
        Code = ErrorCodes.ForeignKeyConflict,
        MessageKey = ErrorMessageKeys.ErrorsForeignKeyConflict,
        Message = "Cannot delete because this item is referenced by other records."
    };

    public static ApiErrorDetail UniqueConflict(string? field = null) => new()
    {
        Code = ErrorCodes.UniqueConflict,
        MessageKey = ErrorMessageKeys.ErrorsUniqueConflict,
        Message = "A record with the same value already exists.",
        Params = field is null ? null : new Dictionary<string, object> { ["field"] = field }
    };

    public static ApiErrorDetail BadRequest(string messageKey, string message, string code = ErrorCodes.BadRequest) => new()
    {
        Code = code,
        MessageKey = messageKey,
        Message = message
    };

    public static ApiErrorDetail EmailAlreadyUsed() => new()
    {
        Code = ErrorCodes.EmailAlreadyUsed,
        MessageKey = ErrorMessageKeys.AuthEmailAlreadyUsed,
        Message = "This email is already in use."
    };

    public static ApiErrorDetail InvalidCredentials() => new()
    {
        Code = ErrorCodes.InvalidCredentials,
        MessageKey = ErrorMessageKeys.AuthInvalidCredentials,
        Message = "Invalid email or password."
    };

    public static ApiErrorDetail AccountLocked() => new()
    {
        Code = ErrorCodes.AccountLocked,
        MessageKey = ErrorMessageKeys.AuthAccountLocked,
        Message = "This account has been locked."
    };

    public static ApiErrorDetail InvalidResetToken() => new()
    {
        Code = ErrorCodes.InvalidResetToken,
        MessageKey = ErrorMessageKeys.AuthInvalidResetToken,
        Message = "Invalid or expired password reset token."
    };

    public static ApiErrorDetail InvalidRefreshToken() => new()
    {
        Code = ErrorCodes.InvalidRefreshToken,
        MessageKey = ErrorMessageKeys.AuthInvalidRefreshToken,
        Message = "Invalid or expired refresh token."
    };

    public static ApiErrorDetail PasswordConfirmMismatch() => new()
    {
        Code = ErrorCodes.PasswordConfirmMismatch,
        MessageKey = ErrorMessageKeys.ValidationPasswordConfirmMismatch,
        Message = "Password confirmation does not match."
    };

    public static ApiErrorDetail RequiredField(string field) => new()
    {
        Code = ErrorCodes.ValidationFailed,
        MessageKey = ErrorMessageKeys.ValidationRequired,
        Message = "Required field is missing.",
        Params = new Dictionary<string, object> { ["field"] = field }
    };

    public static ApiErrorDetail ConnectionAlreadyExists() => new()
    {
        Code = ErrorCodes.ConnectionAlreadyExists,
        MessageKey = ErrorMessageKeys.VeteranConnectionAlreadyExists,
        Message = "This connection already exists."
    };

    public static ApiErrorDetail SelfConnectionNotAllowed() => new()
    {
        Code = ErrorCodes.SelfConnectionNotAllowed,
        MessageKey = ErrorMessageKeys.VeteranConnectionSelfNotAllowed,
        Message = "Cannot create a connection with the same veteran."
    };

    public static ApiErrorDetail EventAlreadyRegistered() => new()
    {
        Code = ErrorCodes.EventAlreadyRegistered,
        MessageKey = ErrorMessageKeys.CommunityEventAlreadyRegistered,
        Message = "You have already registered for this event."
    };

    public static ApiErrorDetail EventFull() => new()
    {
        Code = ErrorCodes.EventFull,
        MessageKey = ErrorMessageKeys.CommunityEventFull,
        Message = "This event has reached maximum capacity."
    };

    public static ApiErrorDetail EventNotRegistered() => new()
    {
        Code = ErrorCodes.EventNotRegistered,
        MessageKey = ErrorMessageKeys.CommunityEventNotRegistered,
        Message = "You have not registered for this event."
    };

    public static ApiErrorDetail Forbidden(string? detail = null) => new()
    {
        Code = ErrorCodes.Forbidden,
        MessageKey = ErrorMessageKeys.ErrorsForbidden,
        Message = "You do not have permission to perform this action.",
        Params = detail is null ? null : new Dictionary<string, object> { ["detail"] = detail }
    };

    public static ApiErrorDetail VeteranProfileRequired() => new()
    {
        Code = ErrorCodes.VeteranProfileRequired,
        MessageKey = ErrorMessageKeys.VeteranProfileRequired,
        Message = "A veteran profile is required to perform this action."
    };

    public static ApiErrorDetail NationalIdAlreadyUsed() => new()
    {
        Code = ErrorCodes.NationalIdAlreadyUsed,
        MessageKey = ErrorMessageKeys.AuthNationalIdAlreadyUsed,
        Message = "This national ID is already registered."
    };

    public static ApiErrorDetail AlreadyVerified() => new()
    {
        Code = ErrorCodes.AlreadyVerified,
        MessageKey = ErrorMessageKeys.VeteranVerificationAlreadyVerified,
        Message = "This account is already verified."
    };

    public static ApiErrorDetail PendingVerificationExists() => new()
    {
        Code = ErrorCodes.PendingVerificationExists,
        MessageKey = ErrorMessageKeys.VeteranVerificationPendingExists,
        Message = "A verification request is already pending review."
    };

    public static ApiErrorDetail IdCardExtractionFailed() => new()
    {
        Code = ErrorCodes.IdCardExtractionFailed,
        MessageKey = ErrorMessageKeys.VeteranVerificationExtractionFailed,
        Message = "Could not read information from the ID card image."
    };

    public static ApiErrorDetail IdCardExtractionNotConfigured() => new()
    {
        Code = ErrorCodes.BadRequest,
        MessageKey = ErrorMessageKeys.VeteranVerificationNotConfigured,
        Message = "AI extraction is not configured."
    };

    public static ApiErrorDetail ImportEmptyFile() => new()
    {
        Code = ErrorCodes.ImportEmptyFile,
        MessageKey = ErrorMessageKeys.UsersImportEmptyFile,
        Message = "The import file contains no data rows."
    };

    public static ApiErrorDetail ImportInvalidHeader() => new()
    {
        Code = ErrorCodes.ImportInvalidHeader,
        MessageKey = ErrorMessageKeys.UsersImportInvalidHeader,
        Message = "The import file has invalid or missing column headers."
    };

    public static ApiErrorDetail ImportInvalidFile() => new()
    {
        Code = ErrorCodes.ImportInvalidFile,
        MessageKey = ErrorMessageKeys.UsersImportInvalidFile,
        Message = "The import file is invalid or unsupported."
    };

    public static ApiErrorDetail ValidationFailed() => new()
    {
        Code = ErrorCodes.ValidationFailed,
        MessageKey = "errors.validation_failed",
        Message = "One or more validation errors occurred."
    };

    public static ApiErrorDetail MediaUploadFailed(string? detail = null) => new()
    {
        Code = ErrorCodes.MediaUploadFailed,
        MessageKey = ErrorMessageKeys.MediaUploadFailed,
        Message = "File upload failed.",
        Params = detail is null ? null : new Dictionary<string, object> { ["detail"] = detail }
    };

    public static ApiErrorDetail MediaFileTooLarge(long maxBytes) => new()
    {
        Code = ErrorCodes.MediaFileTooLarge,
        MessageKey = ErrorMessageKeys.MediaFileTooLarge,
        Message = "File is too large.",
        Params = new Dictionary<string, object> { ["maxBytes"] = maxBytes }
    };

    public static ApiErrorDetail MediaInvalidType() => new()
    {
        Code = ErrorCodes.MediaInvalidType,
        MessageKey = ErrorMessageKeys.MediaInvalidType,
        Message = "File type is not allowed."
    };

    /// <summary>
    /// Maps legacy Vietnamese messages to catalog entries (migration helper).
    /// </summary>
    public static ApiErrorDetail FromLegacyMessage(string message) => message switch
    {
        "Email đã được sử dụng." => EmailAlreadyUsed(),
        "Email hoặc mật khẩu không đúng." => InvalidCredentials(),
        "Tài khoản đã bị khóa." => AccountLocked(),
        "Mật khẩu xác nhận không khớp." => PasswordConfirmMismatch(),
        "Token không hợp lệ hoặc đã hết hạn." => InvalidResetToken(),
        "Kết nối đã tồn tại." => ConnectionAlreadyExists(),
        "Không thể tạo kết nối với chính mình." => SelfConnectionNotAllowed(),
        "Không thể xóa vì đang được sử dụng bởi bản ghi khác." => ForeignKeyConflict(),
        "Đã đăng ký sự kiện này." => EventAlreadyRegistered(),
        "Sự kiện đã đầy." => EventFull(),
        _ when message.StartsWith("Upload thất bại", StringComparison.OrdinalIgnoreCase) => MediaUploadFailed(message),
        _ when message.Contains("Không tìm thấy", StringComparison.OrdinalIgnoreCase) => NotFound(),
        _ => Unknown(message)
    };
}
