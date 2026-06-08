using CCB_API.Constants;

namespace CCB_API.Helpers;

public readonly record struct ApiMessage(string Key, string Text);

public static class ApiMessages
{
    public static ApiMessage Created(string? resource = null) => new(
        SuccessMessageKeys.Created,
        "Created successfully.");

    public static ApiMessage Updated() => new(SuccessMessageKeys.Updated, "Updated successfully.");
    public static ApiMessage Deleted() => new(SuccessMessageKeys.Deleted, "Deleted successfully.");
    public static ApiMessage Published() => new(SuccessMessageKeys.Published, "Published successfully.");
    public static ApiMessage TagsAssigned() => new(SuccessMessageKeys.TagsAssigned, "Tags assigned successfully.");
    public static ApiMessage StatusUpdated() => new(SuccessMessageKeys.StatusUpdated, "Status updated successfully.");
    public static ApiMessage Uploaded() => new(SuccessMessageKeys.Uploaded, "Uploaded successfully.");

    public static ApiMessage AuthRegister() => new(SuccessMessageKeys.AuthRegister, "Registration successful.");
    public static ApiMessage AuthLogin() => new(SuccessMessageKeys.AuthLogin, "Login successful.");
    public static ApiMessage AuthForgotPasswordHint() => new(SuccessMessageKeys.AuthForgotPasswordHint,
        "If the email exists, you will receive password reset instructions.");
    public static ApiMessage AuthResetPassword() => new(SuccessMessageKeys.AuthResetPassword, "Password reset successful.");

    public static ApiMessage UserCreated() => new(SuccessMessageKeys.UserCreated, "User created successfully.");
    public static ApiMessage UserRolesUpdated() => new(SuccessMessageKeys.UserRolesUpdated, "Roles updated successfully.");
    public static ApiMessage UserActivated() => new(SuccessMessageKeys.UserActivated, "Account activated.");
    public static ApiMessage UserDeactivated() => new(SuccessMessageKeys.UserDeactivated, "Account deactivated.");

    public static ApiMessage AuthPasswordChanged() => new(SuccessMessageKeys.AuthPasswordChanged, "Password changed successfully.");
    public static ApiMessage UsersImportSuccess() => new(SuccessMessageKeys.UsersImportSuccess, "Veteran import completed.");

    public static ApiMessage ConnectionRequestSent() => new(SuccessMessageKeys.ConnectionRequestSent, "Connection request sent.");
    public static ApiMessage EventRegistered() => new(SuccessMessageKeys.EventRegistered, "Event registration successful.");
    public static ApiMessage EventRegistrationCancelled() => new(SuccessMessageKeys.EventRegistrationCancelled, "Event registration cancelled.");
    public static ApiMessage NotificationSent() => new(SuccessMessageKeys.NotificationSent, "Notification sent.");
}
