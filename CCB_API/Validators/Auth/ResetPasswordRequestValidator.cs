using CCB_API.Constants;
using CCB_API.DTOs.Auth;
using CCB_API.Helpers;
using FluentValidation;

namespace CCB_API.Validators.Auth;

public class ResetPasswordRequestValidator : AbstractValidator<ResetPasswordRequest>
{
    public ResetPasswordRequestValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessageKey(ValidationMessageKeys.Required)
            .Must(EmailValidationHelper.IsValid).WithMessageKey(ValidationMessageKeys.EmailInvalid);
        RuleFor(x => x.Token).NotEmpty().WithMessageKey(ValidationMessageKeys.Required);
        RuleFor(x => x.NewPassword)
            .NotEmpty().WithMessageKey(ValidationMessageKeys.PasswordRequired)
            .Must(PasswordValidationRules.HasMinLength).WithMessageKey(ValidationMessageKeys.PasswordMinLength)
            .Must(PasswordValidationRules.HasUpperAndLowerCase).WithMessageKey(ValidationMessageKeys.PasswordCaseRequired);
        RuleFor(x => x.ConfirmPassword).Equal(x => x.NewPassword)
            .WithMessageKey(ValidationMessageKeys.PasswordConfirmMismatch);
    }
}
