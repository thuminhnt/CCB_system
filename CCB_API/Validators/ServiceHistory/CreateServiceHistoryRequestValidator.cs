using CCB_API.DTOs.ServiceHistory;
using FluentValidation;

namespace CCB_API.Validators.ServiceHistory;

public class CreateServiceHistoryRequestValidator : AbstractValidator<CreateServiceHistoryRequest>
{
    public CreateServiceHistoryRequestValidator()
    {
        RuleFor(x => x.VeteranId).NotEmpty().WithMessage("VeteranId không được để trống.");
        RuleFor(x => x.StartYear).GreaterThan(0).WithMessage("Năm bắt đầu phải lớn hơn 0.");
        RuleFor(x => x.EndYear).GreaterThanOrEqualTo(x => x.StartYear)
            .When(x => x.EndYear.HasValue)
            .WithMessage("Năm kết thúc phải lớn hơn hoặc bằng năm bắt đầu.");
    }
}
