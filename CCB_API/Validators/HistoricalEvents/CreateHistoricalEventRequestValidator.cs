using CCB_API.Constants;
using CCB_API.DTOs.HistoricalEvents;
using CCB_API.Helpers;
using FluentValidation;

namespace CCB_API.Validators.HistoricalEvents;

public class CreateHistoricalEventRequestValidator : AbstractValidator<CreateHistoricalEventRequest>
{
    public CreateHistoricalEventRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().WithMessageKey(ValidationMessageKeys.TitleRequired).MaximumLength(500);
        RuleFor(x => x.YearStart).GreaterThan(0).WithMessageKey(ValidationMessageKeys.YearStartPositive);
        RuleFor(x => x.YearEnd).GreaterThanOrEqualTo(x => x.YearStart)
            .When(x => x.YearEnd.HasValue)
            .WithMessageKey(ValidationMessageKeys.YearEndAfterStart);
    }
}
