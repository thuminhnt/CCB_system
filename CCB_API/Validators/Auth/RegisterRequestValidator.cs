using CCB_API.Constants;
using CCB_API.DTOs.Auth;
using CCB_API.Helpers;
using FluentValidation;

namespace CCB_API.Validators.Auth;

public class RegisterRequestValidator : AbstractValidator<RegisterRequest>
{
    public RegisterRequestValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().WithMessageKey(ValidationMessageKeys.FullNameRequired).MaximumLength(200);
        RuleFor(x => x.Email).NotEmpty().WithMessageKey(ValidationMessageKeys.Required)
            .EmailAddress().WithMessageKey(ValidationMessageKeys.EmailInvalid);
        RuleFor(x => x.Password).NotEmpty().WithMessageKey(ValidationMessageKeys.PasswordRequired)
            .MinimumLength(6).WithMessageKey(ValidationMessageKeys.PasswordMinLength);
        RuleFor(x => x.ConfirmPassword).Equal(x => x.Password)
            .WithMessageKey(ValidationMessageKeys.PasswordConfirmMismatch);
    }
}
