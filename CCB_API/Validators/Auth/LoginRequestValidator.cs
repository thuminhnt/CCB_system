using CCB_API.Constants;
using CCB_API.DTOs.Auth;
using CCB_API.Helpers;
using FluentValidation;

namespace CCB_API.Validators.Auth;

public class LoginRequestValidator : AbstractValidator<LoginRequest>
{
    public LoginRequestValidator()
    {
        RuleFor(x => x.Email).NotEmpty().WithMessageKey(ValidationMessageKeys.Required)
            .EmailAddress().WithMessageKey(ValidationMessageKeys.EmailInvalid);
        RuleFor(x => x.Password).NotEmpty().WithMessageKey(ValidationMessageKeys.PasswordRequired);
    }
}
