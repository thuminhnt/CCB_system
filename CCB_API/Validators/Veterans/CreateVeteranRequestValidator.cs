using CCB_API.DTOs.Veterans;
using FluentValidation;

namespace CCB_API.Validators.Veterans;

public class CreateVeteranRequestValidator : AbstractValidator<CreateVeteranRequest>
{
    public CreateVeteranRequestValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().WithMessage("Họ tên không được để trống.").MaximumLength(200);
        RuleFor(x => x.Status).Must(s => new[] { "active", "deceased", "unknown" }.Contains(s))
            .WithMessage("Trạng thái phải là active, deceased hoặc unknown.");
        RuleFor(x => x.BirthYear).LessThanOrEqualTo(DateTime.UtcNow.Year).When(x => x.BirthYear.HasValue);
    }
}
