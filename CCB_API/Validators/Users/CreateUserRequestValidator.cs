using CCB_API.Constants;
using CCB_API.DTOs.Users;
using CCB_API.Helpers;
using FluentValidation;

namespace CCB_API.Validators.Users;

public class CreateUserRequestValidator : AbstractValidator<CreateUserRequest>
{
    private static readonly string[] AllowedRoles = ["admin", "veteran", "user"];

    public CreateUserRequestValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().WithMessageKey(ValidationMessageKeys.FullNameRequired).MaximumLength(200);
        RuleFor(x => x.Email).NotEmpty().WithMessageKey(ValidationMessageKeys.Required)
            .EmailAddress().WithMessageKey(ValidationMessageKeys.EmailInvalid);
        RuleFor(x => x.Password).NotEmpty().WithMessageKey(ValidationMessageKeys.PasswordRequired)
            .MinimumLength(6).WithMessageKey(ValidationMessageKeys.PasswordMinLength);
        RuleFor(x => x.ConfirmPassword).Equal(x => x.Password)
            .WithMessageKey(ValidationMessageKeys.PasswordConfirmMismatch);
        RuleFor(x => x.Role).NotEmpty().WithMessageKey(ValidationMessageKeys.RoleRequired)
            .Must(r => AllowedRoles.Contains(r, StringComparer.OrdinalIgnoreCase))
            .WithMessageKey(ValidationMessageKeys.RoleInvalid);
    }
}
