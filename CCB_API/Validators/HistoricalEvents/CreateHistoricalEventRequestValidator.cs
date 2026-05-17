using CCB_API.DTOs.HistoricalEvents;
using FluentValidation;

namespace CCB_API.Validators.HistoricalEvents;

public class CreateHistoricalEventRequestValidator : AbstractValidator<CreateHistoricalEventRequest>
{
    public CreateHistoricalEventRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().WithMessage("Tiêu đề không được để trống.").MaximumLength(500);
        RuleFor(x => x.YearStart).GreaterThan(0).WithMessage("Năm bắt đầu phải lớn hơn 0.");
        RuleFor(x => x.YearEnd).GreaterThanOrEqualTo(x => x.YearStart)
            .When(x => x.YearEnd.HasValue)
            .WithMessage("Năm kết thúc phải lớn hơn hoặc bằng năm bắt đầu.");
    }
}
