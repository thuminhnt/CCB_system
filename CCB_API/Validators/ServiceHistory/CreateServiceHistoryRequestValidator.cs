using CCB_API.Constants;
using CCB_API.DTOs.ServiceHistory;
using CCB_API.Helpers;
using FluentValidation;

namespace CCB_API.Validators.ServiceHistory;

public class CreateServiceHistoryRequestValidator : AbstractValidator<CreateServiceHistoryRequest>
{
    public CreateServiceHistoryRequestValidator()
    {
        RuleFor(x => x.VeteranId).NotEmpty().WithMessageKey(ValidationMessageKeys.VeteranIdRequired);
        RuleFor(x => x.StartYear).GreaterThan(0).WithMessageKey(ValidationMessageKeys.YearStartPositive);
        RuleFor(x => x.EndYear).GreaterThanOrEqualTo(x => x.StartYear)
            .When(x => x.EndYear.HasValue)
            .WithMessageKey(ValidationMessageKeys.YearEndAfterStart);
    }
}
