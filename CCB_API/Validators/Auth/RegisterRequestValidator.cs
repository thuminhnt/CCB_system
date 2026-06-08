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
        RuleFor(x => x.Email)
            .NotEmpty().WithMessageKey(ValidationMessageKeys.Required)
            .Must(EmailValidationHelper.IsValid).WithMessageKey(ValidationMessageKeys.EmailInvalid);
        RuleFor(x => x.NationalId)
            .NotEmpty().WithMessageKey(ValidationMessageKeys.NationalIdRequired)
            .Must(id => NationalIdHelper.IsValidFormat(NationalIdHelper.Normalize(id)))
            .WithMessageKey(ValidationMessageKeys.NationalIdInvalid);
        RuleFor(x => x.Password)
            .NotEmpty().WithMessageKey(ValidationMessageKeys.PasswordRequired)
            .Must(PasswordValidationRules.HasMinLength).WithMessageKey(ValidationMessageKeys.PasswordMinLength)
            .Must(PasswordValidationRules.HasUpperAndLowerCase).WithMessageKey(ValidationMessageKeys.PasswordCaseRequired);
        RuleFor(x => x.ConfirmPassword).Equal(x => x.Password)
            .WithMessageKey(ValidationMessageKeys.PasswordConfirmMismatch);
    }
}
