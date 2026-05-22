using CCB_API.Constants;
using CCB_API.DTOs.Veterans;
using CCB_API.Helpers;
using FluentValidation;

namespace CCB_API.Validators.Veterans;

public class CreateVeteranRequestValidator : AbstractValidator<CreateVeteranRequest>
{
    public CreateVeteranRequestValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().WithMessageKey(ValidationMessageKeys.FullNameRequired).MaximumLength(200);
        RuleFor(x => x.Status).Must(s => new[] { "active", "deceased", "unknown" }.Contains(s))
            .WithMessageKey(ValidationMessageKeys.VeteranStatusInvalid);
        RuleFor(x => x.BirthYear).LessThanOrEqualTo(DateTime.UtcNow.Year).When(x => x.BirthYear.HasValue);
    }
}
