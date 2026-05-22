using CCB_API.Constants;
using CCB_API.DTOs.Veterans;
using CCB_API.Helpers;
using FluentValidation;

namespace CCB_API.Validators.Veterans;

public class UpdateVeteranRequestValidator : AbstractValidator<UpdateVeteranRequest>
{
    public UpdateVeteranRequestValidator()
    {
        RuleFor(x => x.FullName).MaximumLength(200).When(x => x.FullName != null);
        RuleFor(x => x.Status).Must(s => new[] { "active", "deceased", "unknown" }.Contains(s))
            .When(x => x.Status != null)
            .WithMessageKey(ValidationMessageKeys.VeteranStatusInvalid);
    }
}
